/**
 * Example Sentence Generation API
 *
 * All example generation is now handled server-side through /api/examples route
 * for security and rate limiting purposes.
 */

export interface ExampleResponse {
  examples: string[];
}

/**
 * Generate example sentences for a given word
 *
 * This function calls the server-side API route which handles:
 * - API key management (secure, server-side only)
 * - Rate limiting (20 req/min per IP)
 * - Input validation (Zod schemas)
 * - Model selection (DeepSeek, Gemini, or other HF models)
 * - Translation of examples to target language
 *
 * @param word - The word to generate examples for (1-100 characters)
 * @param count - Number of examples to generate (1-10)
 * @param preferredModel - AI model preference: 'deepseek' | 'gemini' | 'auto'
 * @param sourceLang - Source language ISO code (e.g., 'en', 'de', 'fr')
 * @param targetLang - Target language ISO code for translations
 * @returns Promise with array of example sentences (with translations)
 */
export async function generateExamples(
  word: string,
  count: number = 3,
  preferredModel?: string, // 'deepseek' | 'gemini' | 'auto'
  sourceLang: string = 'en',
  targetLang: string = 'tr'
): Promise<ExampleResponse> {
  // Get user preference from localStorage if not provided
  if (!preferredModel && typeof window !== 'undefined') {
    const savedModel = localStorage.getItem('preferredModel');
    if (savedModel && ['deepseek', 'gemini', 'auto'].includes(savedModel)) {
      preferredModel = savedModel as 'deepseek' | 'gemini' | 'auto';
    }
  }

  try {
    const response = await fetch('/api/examples', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        word,
        count,
        sourceLang,
        targetLang,
        preferredModel: preferredModel || 'auto',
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
      throw new Error(errorData.error || 'Examples service error');
    }

    const data = await response.json();
    return { examples: data.examples };
  } catch (error) {
    // Re-throw with user-friendly message
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Network error. Please check your connection and try again.');
  }
}
