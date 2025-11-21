// PDF.js will be imported dynamically to avoid SSR issues
let pdfjsLib: unknown = null;

async function getPdfJs() {
  if (!pdfjsLib && typeof window !== 'undefined') {
    pdfjsLib = await import('pdfjs-dist');
    // Configure PDF.js worker - CDN'den yükle
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pdfjs = pdfjsLib as any;
    if (!pdfjs.GlobalWorkerOptions.workerSrc) {
      pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
    }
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
  } catch {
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
// PDF processing functions only
