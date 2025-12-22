export interface WordDefinition {
  definition: string;
  example?: string;
  partOfSpeech?: string;
  translation?: string;
  synonyms?: string[];
  antonyms?: string[];
}

export interface WordDetails {
  word: string;
  definitions: WordDefinition[];
  translations: string[];
}

// Dictionary lookup via server-side API route (secure)
export async function getWordDefinitions(
  word: string,
  sourceLang: string = 'en',
  targetLang: string = 'tr'
): Promise<WordDetails> {
  try {
    const response = await fetch('/api/dictionary', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        word,
        sourceLang,
        targetLang,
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
      throw new Error(errorData.error || 'Dictionary service error');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    // Re-throw with user-friendly message
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Network error. Please check your connection and try again.');
  }
}
