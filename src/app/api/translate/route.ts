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

// Input validation schema — supports single text OR batch texts array
const translateSchema = z.object({
  text: z.string().min(1).max(5000, 'Text must be 5000 characters or less').optional(),
  texts: z.array(z.string().min(1).max(5000)).min(1).max(20).optional(),
  targetLang: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/, 'Invalid language code format'),
  sourceLang: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/, 'Invalid language code format').optional(),
});

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const identifier = getClientIdentifier(request);
    const rateLimitResult = checkRateLimit(identifier, RATE_LIMITS.translate);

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
    const validationResult = translateSchema.safeParse(body);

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

    const { text, texts, targetLang, sourceLang = 'auto' } = validationResult.data;

    if (!text && !texts) {
      return NextResponse.json({ error: 'Either text or texts must be provided' }, { status: 400 });
    }

    // Get API key from environment (server-side only)
    const apiKey = process.env.TRANSLATE_API_KEY;

    if (!apiKey) {
      logger.error('[API] Translation API key not configured');
      return NextResponse.json(
        { error: 'Translation service is not configured' },
        { status: 503 }
      );
    }

    // Build q param: batch if texts[], single if text
    const qValue = texts ?? text as string;

    // Call Google Translate API — supports both single string and array
    const response = await fetch(
      `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          q: qValue,
          target: targetLang,
          source: sourceLang === 'auto' ? undefined : sourceLang,
          format: 'text',
        }),
      }
    );

    if (!response.ok) {
      logger.error(`[API] Google Translate error: ${response.status}`);
      return NextResponse.json(
        { error: 'Translation service error. Please try again later.' },
        { status: 500 }
      );
    }

    const data = await response.json();
    const translations = data.data.translations as { translatedText: string; detectedSourceLanguage?: string }[];

    const rateLimitHeaders = {
      'X-RateLimit-Limit': rateLimitResult.limit.toString(),
      'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
      'X-RateLimit-Reset': rateLimitResult.reset.toString(),
    };

    // Batch response
    if (texts) {
      return NextResponse.json(
        {
          translatedTexts: translations.map(t => t.translatedText),
          sourceLanguage: translations[0]?.detectedSourceLanguage || sourceLang,
          targetLanguage: targetLang,
        },
        { status: 200, headers: rateLimitHeaders }
      );
    }

    // Single response (backward compatible)
    return NextResponse.json(
      {
        translatedText: translations[0].translatedText,
        sourceLanguage: translations[0].detectedSourceLanguage || sourceLang,
        targetLanguage: targetLang,
      },
      { status: 200, headers: rateLimitHeaders }
    );
  } catch (error) {
    logger.error('[API] Translation error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred. Please try again later.' },
      { status: 500 }
    );
  }
}

// Handle unsupported methods
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST.' },
    { status: 405 }
  );
}
