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
    limit: 30,
    remaining: 29,
    reset: Date.now() + 60000,
  })),
  getClientIdentifier: jest.fn(() => 'test-identifier'),
  RATE_LIMITS: {
    dictionary: {
      maxRequests: 30,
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

describe('Dictionary API Route', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockClear();
  });

  describe('POST /api/dictionary', () => {
    it('should return 400 for invalid input (empty word)', async () => {
      const request = new NextRequest('http://localhost:3000/api/dictionary', {
        method: 'POST',
        body: JSON.stringify({ word: '', sourceLang: 'en', targetLang: 'tr' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Invalid input');
      expect(data.details).toBeDefined();
    });

    it('should return 400 for invalid language code', async () => {
      const request = new NextRequest('http://localhost:3000/api/dictionary', {
        method: 'POST',
        body: JSON.stringify({ word: 'test', sourceLang: 'invalid', targetLang: 'tr' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Invalid input');
      expect(data.details).toBeDefined();
    });

    it('should return 400 for word longer than 100 characters', async () => {
      const longWord = 'a'.repeat(101);
      const request = new NextRequest('http://localhost:3000/api/dictionary', {
        method: 'POST',
        body: JSON.stringify({ word: longWord, sourceLang: 'en', targetLang: 'tr' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toBe('Invalid input');
    });

    it('should successfully fetch definition from Free Dictionary API', async () => {
      // Mock Free Dictionary API response
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => [
          {
            word: 'test',
            meanings: [
              {
                partOfSpeech: 'noun',
                definitions: [
                  {
                    definition: 'A procedure intended to establish the quality',
                    example: 'A test of a new product',
                  },
                ],
              },
            ],
          },
        ],
      });

      const request = new NextRequest('http://localhost:3000/api/dictionary', {
        method: 'POST',
        body: JSON.stringify({ word: 'test', sourceLang: 'en', targetLang: 'tr' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.word).toBe('test');
      expect(data.definitions).toBeDefined();
      expect(Array.isArray(data.definitions)).toBe(true);
    });

    it('should handle Free Dictionary API failure gracefully', async () => {
      // Mock Free Dictionary API failure
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 404,
      });

      const request = new NextRequest('http://localhost:3000/api/dictionary', {
        method: 'POST',
        body: JSON.stringify({ word: 'nonexistentword', sourceLang: 'en', targetLang: 'tr' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.word).toBe('nonexistentword');
      // Should fallback to simple translation
      expect(data.definitions).toBeDefined();
    });

    it('should include rate limit headers in successful response', async () => {
      // Mock Free Dictionary API response
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => [
          {
            word: 'test',
            meanings: [
              {
                partOfSpeech: 'noun',
                definitions: [{ definition: 'A test definition' }],
              },
            ],
          },
        ],
      });

      const request = new NextRequest('http://localhost:3000/api/dictionary', {
        method: 'POST',
        body: JSON.stringify({ word: 'test', sourceLang: 'en', targetLang: 'tr' }),
      });

      const response = await POST(request);

      expect(response.headers.get('X-RateLimit-Limit')).toBe('30');
      expect(response.headers.get('X-RateLimit-Remaining')).toBe('29');
      expect(response.headers.get('X-RateLimit-Reset')).toBeDefined();
    });

    it('should return 429 when rate limit is exceeded', async () => {
      const { checkRateLimit, createRateLimitResponse } = jest.mocked(rateLimitModule);

      checkRateLimit.mockReturnValueOnce({
        success: false,
        limit: 30,
        remaining: 0,
        reset: Date.now() + 60000,
      });

      const request = new NextRequest('http://localhost:3000/api/dictionary', {
        method: 'POST',
        body: JSON.stringify({ word: 'test', sourceLang: 'en', targetLang: 'tr' }),
      });

      await POST(request);

      expect(createRateLimitResponse).toHaveBeenCalled();
    });

    it('should handle unexpected errors gracefully', async () => {
      // Mock request.json() to throw an error to trigger the catch block in route handler
      // This simulates an error during request parsing
      const request = new NextRequest('http://localhost:3000/api/dictionary', {
        method: 'POST',
        body: JSON.stringify({ word: 'test', sourceLang: 'en', targetLang: 'tr' }),
      });

      // Mock request.json() to throw an error
      const originalJson = request.json;
      request.json = jest.fn().mockRejectedValue(new Error('Parse error'));

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe('An unexpected error occurred. Please try again later.');

      // Restore original method
      request.json = originalJson;
    });

    it('should default to en for sourceLang and tr for targetLang', async () => {
      // Mock Free Dictionary API response
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => [
          {
            word: 'test',
            meanings: [
              {
                partOfSpeech: 'noun',
                definitions: [{ definition: 'A test definition' }],
              },
            ],
          },
        ],
      });

      const request = new NextRequest('http://localhost:3000/api/dictionary', {
        method: 'POST',
        body: JSON.stringify({ word: 'test' }), // No sourceLang or targetLang
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.word).toBe('test');
    });
  });

  describe('GET /api/dictionary', () => {
    it('should return 405 Method Not Allowed', async () => {
      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(405);
      expect(data.error).toBe('Method not allowed. Use POST.');
    });
  });
});
