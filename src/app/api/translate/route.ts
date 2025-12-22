import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  checkRateLimit,
  getClientIdentifier,
  RATE_LIMITS,
  createRateLimitResponse,
} from '@/lib/rate-limit';
import { logger } from '@/lib/logger';

// Input validation schema
const translateSchema = z.object({
  text: z.string().min(1).max(5000, 'Text must be 5000 characters or less'),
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

    const { text, targetLang, sourceLang = 'auto' } = validationResult.data;

    // Get API key from environment (server-side only)
    const apiKey = process.env.TRANSLATE_API_KEY;

    if (!apiKey) {
      logger.error('[API] Translation API key not configured');
      return NextResponse.json(
        { error: 'Translation service is not configured' },
        { status: 503 }
      );
    }

    // Call Google Translate API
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
          source: sourceLang === 'auto' ? undefined : sourceLang,
          format: 'text',
        }),
      }
    );

    if (!response.ok) {
      logger.error(`[API] Google Translate error: ${response.status}`);

      // Don't expose API error details to client
      return NextResponse.json(
        { error: 'Translation service error. Please try again later.' },
        { status: 500 }
      );
    }

    const data = await response.json();

    // Return translated text with rate limit headers
    return NextResponse.json(
      {
        translatedText: data.data.translations[0].translatedText,
        sourceLanguage: data.data.translations[0].detectedSourceLanguage || sourceLang,
        targetLanguage: targetLang,
      },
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
    // Log error server-side only
    logger.error('[API] Translation error:', error);

    // Return generic error to client (don't expose internals)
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
