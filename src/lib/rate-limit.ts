/**
 * In-memory rate limiting for Vercel serverless functions
 *
 * Note: This is a simple implementation that works per serverless instance.
 * For production with multiple instances, consider using Upstash Redis or Vercel Edge Config.
 */

interface RateLimitRecord {
  count: number;
  resetTime: number;
}

// In-memory store (per serverless instance)
const rateLimitStore = new Map<string, RateLimitRecord>();

// Cleanup old entries every 10 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of rateLimitStore.entries()) {
    if (now > record.resetTime) {
      rateLimitStore.delete(key);
    }
  }
}, 10 * 60 * 1000);

export interface RateLimitConfig {
  /**
   * Maximum number of requests allowed in the time window
   */
  maxRequests: number;

  /**
   * Time window in milliseconds
   */
  windowMs: number;
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

/**
 * Get client identifier from request.
 *
 * Uses only the client IP (from X-Forwarded-For / X-Real-IP, which Vercel sets).
 * We intentionally do NOT mix in the User-Agent: it is fully client-controlled,
 * so combining it would let an attacker reset their quota just by rotating the
 * UA string on each request. Keying on IP alone keeps the limit enforceable.
 */
export function getClientIdentifier(request: Request): string {
  // In Vercel, the real IP is in x-forwarded-for header
  const forwardedFor = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');

  const ip = forwardedFor?.split(',')[0].trim() || realIp || 'unknown';

  return ip;
}

/**
 * Check if request is within rate limit
 *
 * @param identifier - Unique client identifier (usually IP + user-agent)
 * @param config - Rate limit configuration
 * @returns Rate limit result
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now();
  const record = rateLimitStore.get(identifier);

  // If no record exists or the time window has passed, create a new record
  if (!record || now > record.resetTime) {
    const resetTime = now + config.windowMs;
    rateLimitStore.set(identifier, {
      count: 1,
      resetTime,
    });

    return {
      success: true,
      limit: config.maxRequests,
      remaining: config.maxRequests - 1,
      reset: resetTime,
    };
  }

  // Check if limit is exceeded
  if (record.count >= config.maxRequests) {
    return {
      success: false,
      limit: config.maxRequests,
      remaining: 0,
      reset: record.resetTime,
    };
  }

  // Increment count
  record.count += 1;

  return {
    success: true,
    limit: config.maxRequests,
    remaining: config.maxRequests - record.count,
    reset: record.resetTime,
  };
}

/**
 * Rate limit configurations for different endpoints
 */
export const RATE_LIMITS = {
  translate: {
    maxRequests: 60,
    windowMs: 60 * 1000, // 60 requests per minute
  },
  dictionary: {
    maxRequests: 30,
    windowMs: 60 * 1000, // 30 requests per minute
  },
  examples: {
    maxRequests: 20,
    windowMs: 60 * 1000, // 20 requests per minute
  },
} as const;

/**
 * Create rate limit response with appropriate headers
 */
export function createRateLimitResponse(
  result: RateLimitResult,
  message: string = 'Too many requests. Please try again later.'
): Response {
  const resetDate = new Date(result.reset).toUTCString();

  return new Response(
    JSON.stringify({
      error: message,
      limit: result.limit,
      remaining: result.remaining,
      reset: result.reset,
      resetDate,
    }),
    {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'X-RateLimit-Limit': result.limit.toString(),
        'X-RateLimit-Remaining': result.remaining.toString(),
        'X-RateLimit-Reset': result.reset.toString(),
        'Retry-After': Math.ceil((result.reset - Date.now()) / 1000).toString(),
      },
    }
  );
}
