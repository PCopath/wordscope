import { InferenceClient } from "@huggingface/inference";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { translateWithGoogle } from './translation';

export interface ExampleResponse {
  examples: string[];
}

// OpenAI API ile örnek cümleler oluşturma
export async function generateExamplesWithOpenAI(
  word: string,
  count: number = 3
): Promise<ExampleResponse> {
  const apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
  
  if (!apiKey) {
    throw new Error('OpenAI API key bulunamadı');
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `Sen bir İngilizce öğretmenisin. Verilen kelime için ${count} adet farklı anlamda örnek cümle oluştur. Cümleler günlük hayatta kullanılan, anlaşılır ve eğitici olsun.`
          },
          {
            role: 'user',
            content: `"${word}" kelimesi için ${count} adet örnek cümle oluştur. Sadece cümleleri ver, başka açıklama yapma.`
          }
        ],
        max_tokens: 200,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API hatası: ${response.status}`);
    }

    const data = await response.json();
    const examples = data.choices[0].message.content
      .split('\n')
      .filter((line: string) => line.trim().length > 0)
      .map((line: string) => line.replace(/^\d+\.\s*/, '').trim())
      .slice(0, count);

    return { examples };
  } catch (error) {
    throw error;
  }
}

// Google Gemini API ile örnek cümleler oluşturma - Hızlı ve optimize edilmiş
export async function generateExamplesWithGemini(
  word: string,
  count: number = 3
): Promise<ExampleResponse> {
  
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error('Gemini API key bulunamadı');
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    // Gemini 2.5 Flash model - hızlı ve optimize edilmiş
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    const prompt = `Sen bir İngilizce öğretmenisin. "${word}" kelimesi için ${count} adet farklı anlamda örnek cümle oluştur. Cümleler günlük hayatta kullanılan, anlaşılır ve eğitici olsun. Sadece cümleleri numaralandırarak ver (1. 2. 3. gibi), başka açıklama yapma.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const generatedText = response.text();
    
    
    if (generatedText) {
      const examples = await processGeneratedTextWithTranslation(generatedText, word, count);
      
      if (examples.length > 0) {
        return { examples };
      }
    }
    
    throw new Error('Gemini geçerli örnek üretemedi');
    
  } catch (error) {
    throw error;
  }
}

// Hugging Face DeepSeek ile örnek cümleler - Öncelikli model
export async function generateExamplesWithDeepSeek(
  word: string,
  count: number = 3
): Promise<ExampleResponse> {
  
  const apiKey = process.env.NEXT_PUBLIC_HUGGINGFACE_API_KEY;
  
  if (!apiKey) {
    throw new Error('Hugging Face API key bulunamadı');
  }

  try {
    const client = new InferenceClient(apiKey);
    const model = 'deepseek-ai/DeepSeek-V3-0324';
    
    
    const chatCompletion = await client.chatCompletion({
      model: model,
      messages: [
        {
          role: "system",
          content: `Sen bir İngilizce öğretmenisin. Verilen kelime için ${count} adet farklı anlamda örnek cümle oluştur. Cümleler günlük hayatta kullanılan, anlaşılır ve eğitici olsun. Sadece cümleleri ver, başka açıklama yapma.`
        },
        {
          role: "user",
          content: `"${word}" kelimesi için ${count} adet örnek cümle oluştur.`
        }
      ],
      max_tokens: 200,
      temperature: 0.7
    });

    const generatedText = chatCompletion.choices[0]?.message?.content;
    
    if (generatedText) {
      const examples = await processGeneratedTextWithTranslation(generatedText, word, count);
      
      if (examples.length > 0) {
        return { examples };
      }
    }
    
    throw new Error('DeepSeek geçerli örnek üretemedi');
    
  } catch (error) {
    throw error;
  }
}

// Diğer Hugging Face modelleri ile örnek cümleler (DeepSeek hariç)
export async function generateExamplesWithOtherHFModels(
  word: string,
  count: number = 3
): Promise<ExampleResponse> {
  
  const apiKey = process.env.NEXT_PUBLIC_HUGGINGFACE_API_KEY;
  
  if (!apiKey) {
    throw new Error('Hugging Face API key bulunamadı');
  }

  try {
    const client = new InferenceClient(apiKey);
    
    // DeepSeek hariç diğer modeller
    const models = [
      'microsoft/DialoGPT-medium',
      'gpt2',
      'distilgpt2'
    ];

    for (const model of models) {
      try {
        
        const chatCompletion = await client.chatCompletion({
          model: model,
          messages: [
            {
              role: "system",
              content: `Sen bir İngilizce öğretmenisin. Verilen kelime için ${count} adet farklı anlamda örnek cümle oluştur. Cümleler günlük hayatta kullanılan, anlaşılır ve eğitici olsun. Sadece cümleleri ver, başka açıklama yapma.`
            },
            {
              role: "user",
              content: `"${word}" kelimesi için ${count} adet örnek cümle oluştur.`
            }
          ],
          max_tokens: 200,
          temperature: 0.7
        });

        const generatedText = chatCompletion.choices[0]?.message?.content;
        
        if (generatedText) {
          const examples = await processGeneratedTextWithTranslation(generatedText, word, count);
          
          if (examples.length > 0) {
            return { examples };
          }
        }
      } catch (error) {
        continue; // Sonraki modeli dene
      }
    }
    
    throw new Error('Tüm Hugging Face modelleri başarısız oldu');
    
  } catch (error) {
    throw error;
  }
}

// Ana fonksiyon: Öncelik sırası - DeepSeek -> Gemini -> Diğer HF modelleri
export async function generateExamples(
  word: string,
  count: number = 3,
  preferredModel?: string // 'deepseek' | 'gemini' | 'auto'
): Promise<ExampleResponse> {
  // localStorage'dan kullanıcı tercihini oku (eğer parametre verilmemişse)
  if (!preferredModel && typeof window !== 'undefined') {
    const savedModel = localStorage.getItem('preferredModel');
    if (savedModel && ['deepseek', 'gemini', 'auto'].includes(savedModel)) {
      preferredModel = savedModel;
    }
  }
  
  
  // Kullanıcı tercihi varsa onu kullan
  if (preferredModel && preferredModel !== 'auto') {
    if (preferredModel === 'deepseek') {
      try {
        return await generateExamplesWithDeepSeek(word, count);
      } catch (error) {
      }
    } else if (preferredModel === 'gemini') {
      try {
        return await generateExamplesWithGemini(word, count);
      } catch (error) {
      }
    }
  }
  
  // Varsayılan öncelik sırası: DeepSeek -> Gemini -> Diğer HF modelleri
  try {
    return await generateExamplesWithDeepSeek(word, count);
  } catch (error) {
  }
  
  try {
    const geminiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (geminiKey) {
      return await generateExamplesWithGemini(word, count);
    }
  } catch (error) {
  }
  
  try {
    return await generateExamplesWithOtherHFModels(word, count);
  } catch {
    const fallbackExamples = await getFallbackExamplesWithTranslation(word);
    return { examples: fallbackExamples };
  }
}

// Hugging Face API ile örnek cümleler - SDK ile geliştirilmiş versiyon
export async function generateExamplesWithHuggingFace(
  word: string,
  count: number = 3
): Promise<ExampleResponse> {
  
  const apiKey = process.env.NEXT_PUBLIC_HUGGINGFACE_API_KEY;
  
  if (!apiKey) {
    const fallbackExamples = await getFallbackExamplesWithTranslation(word);
    return { examples: fallbackExamples };
  }

  try {
    // Hugging Face SDK client'ını oluştur
    const client = new InferenceClient(apiKey);
    
    // Chat completion için uygun modeller
    const models = [
      'deepseek-ai/DeepSeek-V3-0324', // Yeni ve güçlü model
      'microsoft/DialoGPT-medium',    // Alternatif model
      'gpt2',                         // Temel model
      'distilgpt2'                    // Hızlı model
    ];

    for (const model of models) {
      try {
        
        // Chat completion kullan
        const chatCompletion = await client.chatCompletion({
          model: model,
          messages: [
            {
              role: "system",
              content: `Sen bir İngilizce öğretmenisin. Verilen kelime için ${count} adet farklı anlamda örnek cümle oluştur. Cümleler günlük hayatta kullanılan, anlaşılır ve eğitici olsun. Sadece cümleleri ver, başka açıklama yapma.`
            },
            {
              role: "user",
              content: `"${word}" kelimesi için ${count} adet örnek cümle oluştur.`
            }
          ],
          max_tokens: 200,
          temperature: 0.7
        });

        
        const generatedText = chatCompletion.choices[0]?.message?.content;
        
        if (generatedText) {
          const examples = await processGeneratedTextWithTranslation(generatedText, word, count);
          
          if (examples.length > 0) {
            return { examples };
          }
        }
        
        
      } catch (error) {
        
        // Eğer chat completion desteklenmiyorsa, text generation dene
        try {
          
          const textGeneration = await client.textGeneration({
            model: model,
            inputs: `Here are example sentences with the word "${word}":`,
            parameters: {
              max_new_tokens: 150,
              temperature: 0.7,
              do_sample: true,
              top_p: 0.9
            }
          });

          
          const generatedText = textGeneration.generated_text;
          
          if (generatedText) {
            const examples = await processGeneratedTextWithTranslation(generatedText, word, count);
            
            if (examples.length > 0) {
              return { examples };
            }
          }
          
        } catch (textError) {
          continue; // Sonraki modeli dene
        }
      }
    }

    // Tüm modeller başarısız oldu
    const fallbackExamples = await getFallbackExamplesWithTranslation(word);
    return { examples: fallbackExamples };
    
  } catch (error) {
    const fallbackExamples = await getFallbackExamplesWithTranslation(word);
    return { examples: fallbackExamples };
  }
}

// Üretilen metni örnek cümlelere dönüştür ve çevir - SDK için optimize edilmiş
async function processGeneratedTextWithTranslation(text: string, word: string, count: number): Promise<string[]> {
  
  let sentences: string[] = [];
  
  // Chat completion yanıtları için temizleme
  const cleanText = text
    .replace(/Here are example sentences with the word.*?:/gi, '')
    .replace(/Generate.*?sentences.*?:/gi, '')
    .replace(/^\d+\.\s*/gm, '') // Numaralandırmayı kaldır
    .replace(/^[-*]\s*/gm, '') // Liste işaretlerini kaldır
    .replace(/^["']|["']$/gm, '') // Başta ve sonda tırnak işaretlerini kaldır
    .replace(/^["']|["']$/g, '') // Her satırın başında ve sonunda tırnak işaretlerini kaldır
    .replace(/["']/g, '') // Tüm tırnak işaretlerini kaldır
    .trim();
  
  
  // Farklı ayırıcıları dene
  const separators = ['\n', '. ', '! ', '? ', '; '];
  
  for (const separator of separators) {
    sentences = cleanText
      .split(separator)
      .map(s => s.trim())
      .filter(s => {
        // Boş olmayan, kelimeyi içeren ve çok kısa olmayan cümleleri filtrele
        return s.length > 15 && 
               s.toLowerCase().includes(word.toLowerCase()) &&
               !s.toLowerCase().includes('generate') &&
               !s.toLowerCase().includes('example') &&
               !s.toLowerCase().includes('sentence') &&
               !s.toLowerCase().includes('here are') &&
               !s.toLowerCase().includes('word') &&
               !s.toLowerCase().includes('kelimesi') &&
               !s.toLowerCase().includes('için');
      })
      .slice(0, count);
    
    if (sentences.length >= count) {
      break;
    }
  }
  
  // Eğer yeterli cümle bulunamadıysa, daha esnek filtreleme yap
  if (sentences.length < count) {
    const additionalSentences = cleanText
      .split(/[.\n!?;]/)
      .map(s => s.trim())
      .filter(s => s.length > 10 && s.toLowerCase().includes(word.toLowerCase()))
      .filter(s => !sentences.includes(s)) // Zaten var olan cümleleri hariç tut
      .slice(0, count - sentences.length);
    
    sentences = [...sentences, ...additionalSentences];
  }
  
  // Eğer hala yeterli cümle yoksa, fallback örnekler ekle
  if (sentences.length < count) {
    const fallbackNeeded = count - sentences.length;
    const fallbackExamples = getFallbackExamples(word).slice(0, fallbackNeeded);
    sentences = [...sentences, ...fallbackExamples];
  }
  
  
  // Her cümleyi çevir ve birleştir
  const examplesWithTranslation: string[] = [];
  
  for (const sentence of sentences) {
    try {
      const translation = await translateWithGoogle(sentence, 'tr', 'en');
      const combinedExample = `${sentence}\n${translation.translatedText}`;
      examplesWithTranslation.push(combinedExample);
    } catch (error) {
      // Çeviri başarısız olursa sadece İngilizce cümleyi ekle
      examplesWithTranslation.push(sentence);
    }
  }
  
  return examplesWithTranslation;
}

// Geliştirilmiş fallback örnekler
function getFallbackExamples(word: string): string[] {
  const fallbackExamples = [
    `The word "${word}" is commonly used in everyday conversation.`,
    `Many people find "${word}" to be an interesting concept.`,
    `Learning to use "${word}" properly takes practice and understanding.`
  ];
  
  return fallbackExamples;
}

// Fallback örnekler için çevirili versiyon
async function getFallbackExamplesWithTranslation(word: string): Promise<string[]> {
  const fallbackExamples = getFallbackExamples(word);
  const examplesWithTranslation: string[] = [];
  
  for (const example of fallbackExamples) {
    try {
      const translation = await translateWithGoogle(example, 'tr', 'en');
      const combinedExample = `${example}\n${translation.translatedText}`;
      examplesWithTranslation.push(combinedExample);
    } catch (error) {
      // Çeviri başarısız olursa sadece İngilizce cümleyi ekle
      examplesWithTranslation.push(example);
    }
  }
  
  return examplesWithTranslation;
}

// Fallback: Mock örnek cümleler
export function getMockExamples(word: string): string[] {
  const mockExamples: { [key: string]: string[] } = {
    'obscure': [
      'The ancient manuscript contained obscure symbols.',
      'His explanation was deliberately obscure.',
      'The law was written in obscure language.'
    ],
    'magnificent': [
      'The cathedral\'s stained glass windows were magnificent.',
      'She had a magnificent voice that filled the concert hall.',
      'The mountain range created a magnificent backdrop.'
    ],
    'enormous': [
      'The enormous whale breached the surface of the water.',
      'She inherited an enormous fortune from her grandfather.',
      'The enormous crowd gathered in the square.'
    ],
    'beautiful': [
      'The sunset painted the sky in beautiful colors.',
      'She had beautiful handwriting that was easy to read.',
      'The garden was filled with beautiful roses.'
    ],
    'wonderful': [
      'It was a wonderful day for a picnic in the park.',
      'She had a wonderful sense of humor.',
      'The concert was absolutely wonderful.'
    ]
  };

  return mockExamples[word.toLowerCase()] || [
    `This is an example sentence with the word "${word}".`,
    `Another example showing how "${word}" can be used in context.`,
    `Here's a third example sentence containing "${word}".`
  ];
}
