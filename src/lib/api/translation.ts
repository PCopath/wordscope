export interface TranslationResponse {
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
}

// Google Translate via server-side API route (secure)
export async function translateWithGoogle(
  text: string,
  targetLang: string = 'tr',
  sourceLang: string = 'en'
): Promise<TranslationResponse> {
  try {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        targetLang,
        sourceLang,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();

      // Handle rate limiting
      if (response.status === 429) {
        throw new Error('Too many requests. Please wait a moment and try again.');
      }

      // Handle validation errors
      if (response.status === 400) {
        throw new Error(errorData.error || 'Invalid input');
      }

      // Handle service errors
      throw new Error(errorData.error || 'Translation service error');
    }

    const data = await response.json();
    return {
      translatedText: data.translatedText,
      sourceLanguage: data.sourceLanguage,
      targetLanguage: data.targetLanguage,
    };
  } catch (error) {
    // Re-throw with user-friendly message
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Network error. Please check your connection and try again.');
  }
}

// MyMemory API (Ücretsiz alternatif)
export async function translateWithMyMemory(
  text: string, 
  targetLang: string = 'tr', 
  sourceLang: string = 'en'
): Promise<TranslationResponse> {
  try {
    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`
    );

    if (!response.ok) {
      throw new Error(`MyMemory API hatası: ${response.status}`);
    }

    const data = await response.json();
    return {
      translatedText: data.responseData.translatedText,
      sourceLanguage: sourceLang,
      targetLanguage: targetLang
    };
  } catch (error) {
    throw error;
  }
}
