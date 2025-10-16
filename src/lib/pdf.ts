// PDF.js will be imported dynamically to avoid SSR issues
let pdfjsLib: unknown = null;

async function getPdfJs() {
  if (!pdfjsLib && typeof window !== 'undefined') {
    pdfjsLib = await import('pdfjs-dist');
    // Configure PDF.js worker
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (pdfjsLib as any).GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pdf = await (pdfjs as any).getDocument({ data: arrayBuffer }).promise;
    
    let fullText = '';
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item: { str: string }) => item.str)
        .join(' ');
      fullText += pageText + '\n';
    }
    
    return fullText;
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    throw new Error('PDF metni çıkarılırken hata oluştu');
  }
}

// PDF metnini temizle
export function cleanPdfText(text: string): string {
  // Önce metin formatını analiz et
  const hasSpacesBetweenLetters = /[a-zA-Z]\s+[a-zA-Z]\s+[a-zA-Z]/.test(text);
  const hasSpacesBetweenWords = /\s+[a-zA-Z]{3,}\s+/.test(text);
  
  if (hasSpacesBetweenLetters && !hasSpacesBetweenWords) {
    // Durum 1: Her harf arasında boşluk var (PDF OCR sorunu)
    return text
      .replace(/([a-zA-Z])\s+([a-zA-Z])/g, '$1$2') // Harfler arasındaki boşlukları kaldır
      .replace(/([a-zA-Z])\s+([a-zA-Z])/g, '$1$2') // Tekrar uygula
      .replace(/([a-zA-Z])\s+([a-zA-Z])/g, '$1$2') // Üçüncü kez uygula
      .replace(/\s+/g, ' ') // Kalan boşlukları temizle
      .trim();
  } else if (hasSpacesBetweenLetters && hasSpacesBetweenWords) {
    // Durum 2: Hem harfler arasında hem kelimeler arasında boşluk var
    return text
      .replace(/([a-zA-Z])\s+([a-zA-Z])\s+([a-zA-Z])/g, '$1$2$3') // 3 harfli grupları birleştir
      .replace(/([a-zA-Z])\s+([a-zA-Z])/g, '$1$2') // Kalan harfler arası boşlukları kaldır
      .replace(/\s+/g, ' ') // Fazla boşlukları temizle
      .trim();
  } else {
    // Durum 3: Normal format, sadece fazla boşlukları temizle
    return text
      .replace(/\s+/g, ' ') // Fazla boşlukları tek boşluğa çevir
      .trim();
  }
}

export function findSentencesWithWord(text: string, word: string): { sentence: string; pageNumber: number }[] {
  const cleanedText = cleanPdfText(text);
  const wordLower = word.toLowerCase();
  const results: { sentence: string; pageNumber: number }[] = [];
  
  // Metni sayfalara böl (her sayfa \n ile ayrılmış)
  const pages = cleanedText.split('\n');
  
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
  
  console.log(`🔍 "${word}" kelimesi için ${results.length} cümle bulundu`);
  return results;
}

// Import API functions
// PDF processing functions only
