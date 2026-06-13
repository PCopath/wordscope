import { NextRequest } from 'next/server';
import { POST, GET } from '../route';
import * as rateLimitModule from '@/lib/rate-limit';

// Mock NextResponse
jest.mock('next/server', () => {
  const actual = jest.requireActual('next/server');
  return {
    ...actual,
    NextResponse: {
      ...actual.NextResponse,
      json: jest.fn((data: unknown, init?: { status?: number; headers?: Record<string, string> }) => {
        // Create a mock response with body as string for easy parsing in tests
        const bodyText = JSON.stringify(data);
        const response = new Response(bodyText, {
          status: init?.status || 200,
          headers: {
            'Content-Type': 'application/json',
            ...init?.headers,
          },
        });
        // Store body text for easy access in tests
        (response as Response & { _bodyText?: string })._bodyText = bodyText;
        return response;
      }),
    },
  };
});

// Mock auth — treat all requests as authenticated so route logic is exercised
jest.mock('@/lib/supabase/api-auth', () => ({
  getUserFromRequest: jest.fn(async () => ({ id: 'test-user-id' })),
}));

// Mock the logger
jest.mock('@/lib/logger', () => ({
  logger: {
    error: jest.fn(),
    warn: jest.fn(),
    info: jest.fn(),
    debug: jest.fn(),
    log: jest.fn(),
  },
}));

// Mock rate limiting
jest.mock('@/lib/rate-limit', () => ({
  checkRateLimit: jest.fn(() => ({
    success: true,
    limit: 60,
    remaining: 59,
    reset: Date.now() + 60000,
  })),
  getClientIdentifier: jest.fn(() => 'test-identifier'),
  RATE_LIMITS: {
    translate: {
      maxRequests: 60,
      windowMs: 60000,
    },
  },
  createRateLimitResponse: jest.fn(() =>
    new Response(JSON.stringify({ error: 'Rate limited' }), { status: 429 })
  ),
}));

// Mock fetch - must be set before importing NextRequest
const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('Translate API Route', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  describe('POST /api/translate', () => {
    it('should return 400 for empty text', async () => {
      const request = new NextRequest('http://localhost:3000/api/translate', {
        method: 'POST',
        body: JSON.stringify({ text: '', targetLang: 'tr' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Invalid input');
      expect(data.details).toBeDefined();
    });

    it('should return 400 for text longer than 5000 characters', async () => {
      const longText = 'a'.repeat(5001);
      const request = new NextRequest('http://localhost:3000/api/translate', {
        method: 'POST',
        body: JSON.stringify({ text: longText, targetLang: 'tr' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Invalid input');
      expect(data.details).toBeDefined();
      expect(data.details[0].message).toContain('5000 characters or less');
    });

    it('should return 400 for invalid target language code', async () => {
      const request = new NextRequest('http://localhost:3000/api/translate', {
        method: 'POST',
        body: JSON.stringify({ text: 'Hello', targetLang: 'invalid' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Invalid input');
      expect(data.details).toBeDefined();
    });

    it('should return 400 for invalid source language code', async () => {
      const request = new NextRequest('http://localhost:3000/api/translate', {
        method: 'POST',
        body: JSON.stringify({ text: 'Hello', targetLang: 'tr', sourceLang: '123' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Invalid input');
    });

    it('should return 503 when API key is not configured', async () => {
      // Temporarily remove the API key
      const originalKey = process.env.TRANSLATE_API_KEY;
      delete process.env.TRANSLATE_API_KEY;

      const request = new NextRequest('http://localhost:3000/api/translate', {
        method: 'POST',
        body: JSON.stringify({ text: 'Hello', targetLang: 'tr' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(503);
      expect(data.error).toBe('Translation service is not configured');

      // Restore the API key
      process.env.TRANSLATE_API_KEY = originalKey;
    });

    it('should successfully translate text with Google Translate API', async () => {
      // Mock Google Translate API response
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            translations: [
              {
                translatedText: 'Merhaba',
                detectedSourceLanguage: 'en',
              },
            ],
          },
        }),
      });

      const request = new NextRequest('http://localhost:3000/api/translate', {
        method: 'POST',
        body: JSON.stringify({ text: 'Hello', targetLang: 'tr', sourceLang: 'en' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.translatedText).toBe('Merhaba');
      expect(data.sourceLanguage).toBe('en');
      expect(data.targetLanguage).toBe('tr');
    });

    it('should auto-detect source language when not provided', async () => {
      // Mock Google Translate API response
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            translations: [
              {
                translatedText: 'Merhaba',
                detectedSourceLanguage: 'en',
              },
            ],
          },
        }),
      });

      const request = new NextRequest('http://localhost:3000/api/translate', {
        method: 'POST',
        body: JSON.stringify({ text: 'Hello', targetLang: 'tr' }), // No sourceLang
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.translatedText).toBe('Merhaba');
      expect(data.sourceLanguage).toBe('en'); // Detected
    });

    it('should include rate limit headers in successful response', async () => {
      // Mock Google Translate API response
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            translations: [
              {
                translatedText: 'Merhaba',
                detectedSourceLanguage: 'en',
              },
            ],
          },
        }),
      });

      const request = new NextRequest('http://localhost:3000/api/translate', {
        method: 'POST',
        body: JSON.stringify({ text: 'Hello', targetLang: 'tr' }),
      });

      const response = await POST(request);

      expect(response.headers.get('X-RateLimit-Limit')).toBe('60');
      expect(response.headers.get('X-RateLimit-Remaining')).toBe('59');
      expect(response.headers.get('X-RateLimit-Reset')).toBeDefined();
    });

    it('should return 429 when rate limit is exceeded', async () => {
      const { checkRateLimit, createRateLimitResponse } = jest.mocked(rateLimitModule);

      checkRateLimit.mockReturnValueOnce({
        success: false,
        limit: 60,
        remaining: 0,
        reset: Date.now() + 60000,
      });

      const request = new NextRequest('http://localhost:3000/api/translate', {
        method: 'POST',
        body: JSON.stringify({ text: 'Hello', targetLang: 'tr' }),
      });

      await POST(request);

      expect(createRateLimitResponse).toHaveBeenCalled();
    });

    it('should return 500 when Google Translate API fails', async () => {
      // Mock Google Translate API failure
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      const request = new NextRequest('http://localhost:3000/api/translate', {
        method: 'POST',
        body: JSON.stringify({ text: 'Hello', targetLang: 'tr' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe('Translation service error. Please try again later.');
    });

    it('should handle unexpected errors gracefully', async () => {
      // Mock fetch to throw an error
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const request = new NextRequest('http://localhost:3000/api/translate', {
        method: 'POST',
        body: JSON.stringify({ text: 'Hello', targetLang: 'tr' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe('An unexpected error occurred. Please try again later.');
    });

    it('should accept language codes with region (e.g., en-US)', async () => {
      // Mock Google Translate API response
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            translations: [
              {
                translatedText: 'Merhaba',
                detectedSourceLanguage: 'en',
              },
            ],
          },
        }),
      });

      const request = new NextRequest('http://localhost:3000/api/translate', {
        method: 'POST',
        body: JSON.stringify({ text: 'Hello', targetLang: 'tr-TR', sourceLang: 'en-US' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.translatedText).toBe('Merhaba');
    });
  });

  describe('GET /api/translate', () => {
    it('should return 405 Method Not Allowed', async () => {
      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(405);
      expect(data.error).toBe('Method not allowed. Use POST.');
    });
  });
});
