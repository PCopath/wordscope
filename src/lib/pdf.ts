// PDF.js will be imported dynamically to avoid SSR issues
let pdfjsLib: any = null;

async function getPdfJs() {
  if (!pdfjsLib && typeof window !== 'undefined') {
    pdfjsLib = await import('pdfjs-dist');
    // Configure PDF.js worker
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
  }
  return pdfjsLib;
}

export async function extractTextFromPDF(file: File): Promise<string> {
  try {
    const pdfjs = await getPdfJs();
    if (!pdfjs) {
      throw new Error('PDF.js yüklenemedi');
    }

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      fullText += pageText + '\n';
    }
    
    return fullText;
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    throw new Error('PDF metni çıkarılırken hata oluştu');
  }
}

export function findSentencesWithWord(text: string, word: string): { sentence: string; pageNumber: number }[] {
  const wordLower = word.toLowerCase();
  const results: { sentence: string; pageNumber: number }[] = [];
  
  // Metni sayfalara böl (her sayfa \n ile ayrılmış)
  const pages = text.split('\n');
  
  pages.forEach((pageText, pageIndex) => {
    if (pageText.trim().length === 0) return;
    
    const pageNumber = pageIndex + 1;
    const sentences = pageText.split(/[.!?]+/);
    
    sentences.forEach(sentence => {
      const trimmedSentence = sentence.trim();
      if (trimmedSentence.length > 0 && trimmedSentence.toLowerCase().includes(wordLower)) {
        results.push({
          sentence: trimmedSentence,
          pageNumber: pageNumber
        });
      }
    });
  });
  
  return results;
}

// Import API functions
import { 
  translateWithGoogle, 
  translateWithMyMemory, 
  generateExamplesWithOpenAI,
  generateExamplesWithHuggingFace,
  getMockExamples
} from './api';

export async function translateToTurkish(word: string): Promise<string> {
  // Önce mock verilerden kontrol et
  const mockTranslations: { [key: string]: string } = {
    'obscure': 'belirsiz, anlaşılmaz',
    'magnificent': 'muhteşem, görkemli',
    'enormous': 'muazzam, çok büyük',
    'beautiful': 'güzel',
    'wonderful': 'harika, muhteşem',
    'amazing': 'şaşırtıcı, inanılmaz',
    'incredible': 'inanılmaz, muhteşem',
    'fantastic': 'fantastik, harika',
    'brilliant': 'parlak, zeki',
    'excellent': 'mükemmel, harika',
    'broom': 'süpürge',
    'serendipity': 'beklenmedik güzel tesadüf',
    'ephemeral': 'geçici, kısa ömürlü',
    'ubiquitous': 'her yerde bulunan',
    'mellifluous': 'tatlı sesli, ahenkli',
    'petrichor': 'yağmur sonrası toprak kokusu'
  };

  const mockTranslation = mockTranslations[word.toLowerCase()];
  if (mockTranslation) {
    return mockTranslation;
  }

  // API key varsa gerçek çeviri yap
  const translateApiKey = process.env.NEXT_PUBLIC_TRANSLATE_API_KEY;
  
  if (translateApiKey) {
    try {
      console.log('🔄 Google Translate API v2 deneniyor...');
      const result = await translateWithGoogle(word, 'tr', 'en');
      console.log('✅ Google Translate API v2 başarılı:', result.translatedText);
      return result.translatedText;
    } catch (error) {
      console.error('❌ Google Translate API hatası:', error);
      // Fallback olarak MyMemory API'yi dene
      try {
        console.log('🔄 MyMemory API deneniyor...');
        const result = await translateWithMyMemory(word, 'tr', 'en');
        console.log('✅ MyMemory API başarılı:', result.translatedText);
        return result.translatedText;
      } catch (fallbackError) {
        console.error('❌ MyMemory API hatası:', fallbackError);
      }
    }
  } else {
    console.log('⚠️ Google Translate API key bulunamadı, MyMemory API deneniyor...');
    try {
      const result = await translateWithMyMemory(word, 'tr', 'en');
      console.log('✅ MyMemory API başarılı:', result.translatedText);
      return result.translatedText;
    } catch (fallbackError) {
      console.error('❌ MyMemory API hatası:', fallbackError);
    }
  }

  // API yoksa veya hata varsa mock çeviri döndür
  return `${word}: çeviri bulunamadı`;
}

export async function getExampleSentences(word: string, count: number = 3): Promise<string[]> {
  console.log('🔍 getExampleSentences çağrıldı:', { word, count });
  
  // Sadece Hugging Face API kullan
  const huggingfaceApiKey = process.env.NEXT_PUBLIC_HUGGINGFACE_API_KEY;
  console.log('🔑 Hugging Face API Key durumu:', huggingfaceApiKey ? 'Mevcut' : 'Bulunamadı');
  console.log('🔑 API Key başlangıcı:', huggingfaceApiKey ? huggingfaceApiKey.substring(0, 10) + '...' : 'Yok');
  
  if (huggingfaceApiKey) {
    try {
      console.log('🔄 Hugging Face API ile örnek cümleler oluşturuluyor...');
      const result = await generateExamplesWithHuggingFace(word, count);
      console.log('✅ Hugging Face API başarılı:', result.examples);
      console.log('📊 Döndürülen örnek sayısı:', result.examples.length);
      return result.examples;
    } catch (error) {
      console.error('❌ Hugging Face API hatası:', error);
      console.log('🔄 Hata sonrası devam ediliyor...');
    }
  } else {
    console.log('⚠️ Hugging Face API key bulunamadı');
  }

  // API'ler çalışmıyorsa boş döndür
  console.log('❌ Tüm API\'ler başarısız, örnek cümle bulunamadı');
  console.log('📤 Boş array döndürülüyor');
  return [];
}
