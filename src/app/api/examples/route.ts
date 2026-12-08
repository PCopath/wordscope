import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  checkRateLimit,
  getClientIdentifier,
  RATE_LIMITS,
  createRateLimitResponse,
} from '@/lib/rate-limit';
import { LANGUAGE_DETAILS } from '@/lib/constants/languages';
import { logger } from '@/lib/logger';
import { getUserFromRequest } from '@/lib/supabase/api-auth';

// Input validation schema
const examplesSchema = z.object({
  word: z.string().min(1).max(100, 'Word must be 100 characters or less'),
  count: z.number().int().min(1).max(10, 'Count must be between 1 and 10').default(3),
  sourceLang: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/, 'Invalid language code').default('en'),
  targetLang: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/, 'Invalid language code').default('tr'),
  preferredModel: z.enum(['deepseek', 'gemini', 'auto']).optional(),
});

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const identifier = getClientIdentifier(request);
    const rateLimitResult = checkRateLimit(identifier, RATE_LIMITS.examples);

    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    // Auth check (cookie-based, no network call)
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse and validate input
    const body = await request.json();
    const validationResult = examplesSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: 'Invalid input',
          details: validationResult.error.issues.map((issue) => ({
            field: issue.path.join('.'),
            message: issue.message,
          })),
        },
        { status: 400 }
      );
    }

    const { word, count, sourceLang, targetLang, preferredModel } = validationResult.data;

    // Set timeout for the entire operation (30 seconds)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      let examples: string[] = [];

      // Try preferred model first
      if (preferredModel === 'deepseek') {
        examples = await generateWithDeepSeek(word, count, sourceLang, targetLang);
      } else if (preferredModel === 'gemini') {
        examples = await generateWithGemini(word, count, sourceLang, targetLang);
      } else {
        // Auto: Try Gemini (fastest & lowest-cost) -> DeepSeek -> Other HF models
        try {
          examples = await generateWithGemini(word, count, sourceLang, targetLang);
        } catch (geminiError) {
          logger.warn('[API] Gemini example generation failed, falling back to DeepSeek', {
            error: geminiError instanceof Error ? geminiError.message : String(geminiError),
          });
          try {
            examples = await generateWithDeepSeek(word, count, sourceLang, targetLang);
          } catch (deepseekError) {
            logger.warn('[API] DeepSeek example generation failed, falling back to other HF models', {
              error: deepseekError instanceof Error ? deepseekError.message : String(deepseekError),
            });
            examples = await generateWithOtherHFModels(word, count, sourceLang, targetLang);
          }
        }
      }

      clearTimeout(timeoutId);

      return NextResponse.json(
        { examples },
        {
          status: 200,
          headers: {
            'X-RateLimit-Limit': rateLimitResult.limit.toString(),
            'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
            'X-RateLimit-Reset': rateLimitResult.reset.toString(),
          },
        }
      );
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  } catch (error) {
    logger.error('[API] Examples error:', error);

    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again later.' },
      { status: 500 }
    );
  }
}

const HF_CHAT_COMPLETIONS_URL = 'https://router.huggingface.co/v1/chat/completions';

async function callHuggingFaceChatCompletion(
  apiKey: string,
  model: string,
  messages: { role: 'system' | 'user'; content: string }[]
): Promise<string | undefined> {
  const response = await fetch(HF_CHAT_COMPLETIONS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 200,
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(`Hugging Face router error (${response.status}): ${errorText.slice(0, 300)}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  return data.choices?.[0]?.message?.content;
}

// Generate examples with DeepSeek
async function generateWithDeepSeek(
  word: string,
  count: number,
  sourceLang: string,
  targetLang: string
): Promise<string[]> {
  const apiKey = process.env.HUGGINGFACE_API_KEY;

  if (!apiKey) {
    throw new Error('Hugging Face API key not configured');
  }

  const model = 'deepseek-ai/DeepSeek-V3-0324';
  const generatedText = await callHuggingFaceChatCompletion(apiKey, model, [
    {
      role: 'system',
      content: `Sen bir ${LANGUAGE_DETAILS[sourceLang]?.name || sourceLang} öğretmenisin. Verilen kelime için ${count} adet farklı anlamda örnek cümle oluştur. Cümleler günlük hayatta kullanılan, anlaşılır ve eğitici olsun. Cümleleri ${LANGUAGE_DETAILS[sourceLang]?.nativeName || sourceLang} dilinde yaz. Sadece cümleleri ver, başka açıklama yapma.`,
    },
    {
      role: 'user',
      content: `"${word}" kelimesi için ${count} adet örnek cümle oluştur.`,
    },
  ]);

  if (!generatedText) {
    throw new Error('No content generated');
  }

  return await processGeneratedText(generatedText, word, count, sourceLang, targetLang);
}

// Generate examples with Gemini
async function generateWithGemini(
  word: string,
  count: number,
  sourceLang: string,
  targetLang: string
): Promise<string[]> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('Gemini API key not configured');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: 'gemini-3.1-flash-lite',
    generationConfig: {
      maxOutputTokens: 250,
      temperature: 0.7,
    },
  });

  const langName = LANGUAGE_DETAILS[sourceLang]?.nativeName || sourceLang;
  const prompt = `Sen bir ${LANGUAGE_DETAILS[sourceLang]?.name || sourceLang} öğretmenisin. "${word}" kelimesi için ${count} adet farklı anlamda örnek cümle oluştur. Cümleler günlük hayatta kullanılan, anlaşılır ve eğitici olsun. Cümleleri ${langName} dilinde yaz. Sadece cümleleri numaralandırarak ver (1. 2. 3. gibi), başka açıklama yapma.`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const generatedText = response.text();

  if (!generatedText) {
    throw new Error('No content generated');
  }

  return await processGeneratedText(generatedText, word, count, sourceLang, targetLang);
}

// Generate examples with other HF models
async function generateWithOtherHFModels(
  word: string,
  count: number,
  sourceLang: string,
  targetLang: string
): Promise<string[]> {
  const apiKey = process.env.HUGGINGFACE_API_KEY;

  if (!apiKey) {
    throw new Error('Hugging Face API key not configured');
  }

  const models = ['meta-llama/Llama-3.1-8B-Instruct', 'Qwen/Qwen3.5-9B'];

  for (const model of models) {
    try {
      const generatedText = await callHuggingFaceChatCompletion(apiKey, model, [
        {
          role: 'system',
          content: `Sen bir ${LANGUAGE_DETAILS[sourceLang]?.name || sourceLang} öğretmenisin. Verilen kelime için ${count} adet farklı anlamda örnek cümle oluştur. Cümleler günlük hayatta kullanılan, anlaşılır ve eğitici olsun. Cümleleri ${LANGUAGE_DETAILS[sourceLang]?.nativeName || sourceLang} dilinde yaz. Sadece cümleleri ver, başka açıklama yapma.`,
        },
        {
          role: 'user',
          content: `"${word}" kelimesi için ${count} adet örnek cümle oluştur.`,
        },
      ]);

      if (generatedText) {
        const examples = await processGeneratedText(generatedText, word, count, sourceLang, targetLang);
        if (examples.length > 0) {
          return examples;
        }
      }
    } catch {
      continue; // Try next model
    }
  }

  // All models failed, return fallback
  return getFallbackExamples(word, sourceLang);
}

// Process generated text into examples
async function processGeneratedText(
  text: string,
  word: string,
  count: number,
  sourceLang: string,
  targetLang: string
): Promise<string[]> {
  let sentences: string[] = [];

  const cleanText = text
    .replace(/Here are example sentences with the word.*?:/gi, '')
    .replace(/Generate.*?sentences.*?:/gi, '')
    .replace(/^\d+\.\s*/gm, '')
    .replace(/^[-*]\s*/gm, '')
    .replace(/^["']|["']$/gm, '')
    .replace(/["']/g, '')
    .trim();

  const separators = ['\n', '. ', '! ', '? ', '; '];

  for (const separator of separators) {
    sentences = cleanText
      .split(separator)
      .map((s) => s.trim())
      .filter((s) => {
        return (
          s.length > 15 &&
          s.toLowerCase().includes(word.toLowerCase()) &&
          !s.toLowerCase().includes('generate') &&
          !s.toLowerCase().includes('example') &&
          !s.toLowerCase().includes('sentence')
        );
      })
      .slice(0, count);

    if (sentences.length >= count) {
      break;
    }
  }

  if (sentences.length < count) {
    const fallback = getFallbackExamples(word, sourceLang);
    sentences = [...sentences, ...fallback.slice(0, count - sentences.length)];
  }

  // Translate all examples in parallel (one batch, not sequential)
  const translations = await Promise.allSettled(
    sentences.map(sentence => translateText(sentence, targetLang, sourceLang))
  );

  return sentences.map((sentence, i) => {
    const result = translations[i];
    const translation = result.status === 'fulfilled' ? result.value : null;
    return translation ? `${sentence}\n${translation}` : sentence;
  });
}

// Translate text
async function translateText(
  text: string,
  targetLang: string,
  sourceLang: string
): Promise<string | null> {
  const apiKey = process.env.TRANSLATE_API_KEY;

  if (!apiKey) {
    return null;
  }

  try {
    const response = await fetch(
      `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          q: text,
          target: targetLang,
          source: sourceLang,
          format: 'text',
        }),
      }
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return data.data.translations[0].translatedText;
  } catch {
    return null;
  }
}

// Fallback examples
function getFallbackExamples(word: string, sourceLang: string): string[] {
  if (sourceLang === 'pt') {
    return [
      `A palavra "${word}" é comumente usada em conversas do dia a dia.`,
      `Muitas pessoas acham "${word}" um conceito interessante.`,
      `Aprender a usar "${word}" corretamente requer prática e compreensão.`,
    ];
  } else if (sourceLang === 'es') {
    return [
      `La palabra "${word}" se usa comúnmente en conversaciones cotidianas.`,
      `Muchas personas encuentran "${word}" un concepto interesante.`,
      `Aprender a usar "${word}" correctamente requiere práctica y comprensión.`,
    ];
  } else if (sourceLang === 'fr') {
    return [
      `Le mot "${word}" est couramment utilisé dans les conversations quotidiennes.`,
      `Beaucoup de gens trouvent "${word}" un concept intéressant.`,
      `Apprendre à utiliser "${word}" correctement nécessite de la pratique et de la compréhension.`,
    ];
  } else if (sourceLang === 'de') {
    return [
      `Das Wort "${word}" wird häufig in alltäglichen Gesprächen verwendet.`,
      `Viele Menschen finden "${word}" ein interessantes Konzept.`,
      `Das Erlernen der korrekten Verwendung von "${word}" erfordert Übung und Verständnis.`,
    ];
  } else {
    return [
      `The word "${word}" is commonly used in everyday conversation.`,
      `Many people find "${word}" to be an interesting concept.`,
      `Learning to use "${word}" properly takes practice and understanding.`,
    ];
  }
}

// Handle unsupported methods
export async function GET() {
  return NextResponse.json({ error: 'Method not allowed. Use POST.' }, { status: 405 });
}
