import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  checkRateLimit,
  getClientIdentifier,
  RATE_LIMITS,
  createRateLimitResponse,
} from '@/lib/rate-limit';
import { logger } from '@/lib/logger';
import { getSessionFromRequest } from '@/lib/supabase/api-auth';

// Input validation schema
const dictionarySchema = z.object({
  word: z.string().min(1).max(100, 'Word must be 100 characters or less'),
  sourceLang: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/, 'Invalid language code').default('en'),
  targetLang: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/, 'Invalid language code').default('tr'),
});

interface WordDefinition {
  definition: string;
  example?: string;
  partOfSpeech?: string;
  translation?: string;
  synonyms?: string[];
  antonyms?: string[];
}

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const identifier = getClientIdentifier(request);
    const rateLimitResult = checkRateLimit(identifier, RATE_LIMITS.dictionary);

    if (!rateLimitResult.success) {
      return createRateLimitResponse(rateLimitResult);
    }

    // Auth check (cookie-based, no network call)
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse and validate input
    const body = await request.json();
    const validationResult = dictionarySchema.safeParse(body);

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

    const { word, sourceLang, targetLang } = validationResult.data;

    // Try Lexicala API first (for non-English languages)
    if (sourceLang !== 'en') {
      const lexicalaResult = await fetchFromLexicala(word, sourceLang);
      if (lexicalaResult) {
        // Translate definitions to target language
        const translatedResult = await translateDefinitions(
          lexicalaResult,
          sourceLang,
          targetLang
        );

        return NextResponse.json(translatedResult, {
          status: 200,
          headers: {
            'X-RateLimit-Limit': rateLimitResult.limit.toString(),
            'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
            'X-RateLimit-Reset': rateLimitResult.reset.toString(),
          },
        });
      }
    }

    // Fallback to Free Dictionary API
    const freeDictResult = await fetchFromFreeDictionary(word, sourceLang, targetLang);

    return NextResponse.json(freeDictResult, {
      status: 200,
      headers: {
        'X-RateLimit-Limit': rateLimitResult.limit.toString(),
        'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
        'X-RateLimit-Reset': rateLimitResult.reset.toString(),
      },
    });
  } catch (error) {
    logger.error('[API] Dictionary error:', error);

    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again later.' },
      { status: 500 }
    );
  }
}

// Fetch from Lexicala API
async function fetchFromLexicala(
  word: string,
  languageCode: string
): Promise<{ word: string; definitions: WordDefinition[]; translations: string[] } | null> {
  const apiKey = process.env.LEXICALA_API_KEY;

  if (!apiKey || apiKey === 'your_rapidapi_key_here') {
    logger.info('[API] Lexicala API key not configured, skipping');
    return null;
  }

  try {
    const url = `https://lexicala1.p.rapidapi.com/search?text=${encodeURIComponent(word)}&language=${encodeURIComponent(languageCode)}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': 'lexicala1.p.rapidapi.com',
        'x-rapidapi-key': apiKey,
      },
    });

    if (!response.ok) {
      logger.warn(`[API] Lexicala returned ${response.status}, falling back`);
      return null;
    }

    const data = await response.json();
    const definitions: WordDefinition[] = [];
    const results = data.results || [];

    results.forEach((result: Record<string, unknown>) => {
      const headword = result.headword as Record<string, unknown> | undefined;
      const partOfSpeech = headword?.pos as string | undefined;
      const senses = (result.senses || []) as Array<Record<string, unknown>>;

      senses.forEach((sense: Record<string, unknown>) => {
        if (sense.definition) {
          definitions.push({
            definition: (sense.definition as string) || '',
            example: ((sense.examples as string[]) || [])?.[0],
            partOfSpeech: partOfSpeech || (sense.partOfSpeech as string) || undefined,
            synonyms: (sense.synonyms as string[]) || [],
            antonyms: (sense.antonyms as string[]) || [],
          });
        }
      });
    });

    if (definitions.length === 0) {
      return null;
    }

    return {
      word,
      definitions: definitions.slice(0, 10),
      translations: [],
    };
  } catch (error) {
    logger.error('[API] Lexicala error:', error);
    return null;
  }
}

// Fetch from Free Dictionary API
async function fetchFromFreeDictionary(
  word: string,
  sourceLang: string,
  targetLang: string
): Promise<{ word: string; definitions: WordDefinition[]; translations: string[] }> {
  try {
    let lookupWord = word;

    // If source is not English, translate to English first
    if (sourceLang !== 'en') {
      const translation = await translateText(word, 'en', sourceLang);
      if (translation) {
        lookupWord = translation;
      }
    }

    const response = await fetch(
      `https://freedictionaryapi.com/api/v1/entries/en/${encodeURIComponent(lookupWord)}?translations=true&pretty=true`
    );

    if (!response.ok) {
      // If not found, return simple translation
      const simpleTranslation = await translateText(word, targetLang, sourceLang);
      return {
        word,
        definitions: simpleTranslation
          ? [{ definition: simpleTranslation, translation: simpleTranslation }]
          : [],
        translations: simpleTranslation ? [simpleTranslation] : [],
      };
    }

    const data = await response.json();
    const definitions: WordDefinition[] = [];
    const entries = Array.isArray(data) ? data : data.entries || [data];

    entries.forEach((entry: Record<string, unknown>) => {
      const senses = (entry.senses || entry.meanings || []) as Array<Record<string, unknown>>;

      senses.forEach((sense: Record<string, unknown>) => {
        if (sense.definitions && Array.isArray(sense.definitions)) {
          (sense.definitions as Array<Record<string, unknown>>).forEach((d: Record<string, unknown>) => {
            definitions.push({
              definition: (d.definition as string) || '',
              example: (d.example as string) || undefined,
              partOfSpeech: ((sense.partOfSpeech || entry.partOfSpeech) as string) || undefined,
              synonyms: (d.synonyms as string[]) || [],
              antonyms: (d.antonyms as string[]) || [],
            });
          });
        } else if (sense.definition) {
          definitions.push({
            definition: (sense.definition as string) || '',
            example: ((sense.examples as string[]) || [])[0],
            partOfSpeech: (entry.partOfSpeech as string) || undefined,
            synonyms: (sense.synonyms as string[]) || [],
            antonyms: (sense.antonyms as string[]) || [],
          });
        }
      });
    });

    // Translate definitions to target language
    const result = await translateDefinitions(
      { word, definitions: definitions.slice(0, 10), translations: [] },
      sourceLang !== 'en' ? sourceLang : 'en',
      targetLang
    );

    return result;
  } catch (error) {
    logger.error('[API] Free Dictionary error:', error);
    // Final fallback: simple translation
    const simpleTranslation = await translateText(word, targetLang, sourceLang);
    return {
      word,
      definitions: simpleTranslation ? [{ definition: simpleTranslation, translation: simpleTranslation }] : [],
      translations: simpleTranslation ? [simpleTranslation] : [],
    };
  }
}

// Translate definitions
async function translateDefinitions(
  result: { word: string; definitions: WordDefinition[]; translations: string[] },
  sourceLang: string,
  targetLang: string
): Promise<{ word: string; definitions: WordDefinition[]; translations: string[] }> {
  const translations: string[] = [];

  for (const def of result.definitions) {
    const translation = await translateText(def.definition, targetLang, sourceLang);
    if (translation) {
      translations.push(translation);
      def.translation = translation;
    } else {
      translations.push(def.definition);
    }
  }

  return {
    ...result,
    translations: translations.slice(0, 10),
  };
}

// Translate text using server-side API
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

// Handle unsupported methods
export async function GET() {
  return NextResponse.json({ error: 'Method not allowed. Use POST.' }, { status: 405 });
}
