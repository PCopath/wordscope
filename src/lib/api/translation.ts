export interface TranslationResponse {
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
}

// Google Translate API v3
export async function translateWithGoogle(
  text: string, 
  targetLang: string = 'tr', 
  sourceLang: string = 'en'
): Promise<TranslationResponse> {
  const apiKey = process.env.NEXT_PUBLIC_TRANSLATE_API_KEY;
  
  if (!apiKey) {
    throw new Error('Google Translate API key bulunamadı');
  }
  
  try {
    // Google Translate API v2 kullan (API key destekler)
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
          format: 'text'
        })
      }
    );

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Google Translate API v2 detaylı hata:', errorData);
      throw new Error(`Google Translate API v2 hatası: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    return {
      translatedText: data.data.translations[0].translatedText,
      sourceLanguage: data.data.translations[0].detectedSourceLanguage || sourceLang,
      targetLanguage: targetLang
    };
  } catch (error) {
    console.error('Google Translate API v2 hatası:', error);
    throw error;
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
    console.error('MyMemory API hatası:', error);
    throw error;
  }
}
