import { type NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { logger } from '@/lib/logger';

// Security logging helper (only logs suspicious requests in production)
function logSuspiciousRequest(request: NextRequest, reason: string) {
  if (process.env.NODE_ENV === 'production') {
    const suspiciousPatterns = {
      pathname: request.nextUrl.pathname,
      method: request.method,
      userAgent: request.headers.get('user-agent'),
      ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
      reason,
      timestamp: new Date().toISOString(),
    };
    
    // Log using logger (can be extended to send to logging service)
    logger.warn('[SECURITY] Suspicious request detected:', suspiciousPatterns);
  }
}

export async function middleware(request: NextRequest) {
  // Security: Log suspicious POST requests with large bodies
  if (request.method === 'POST') {
    const contentType = request.headers.get('content-type') || '';
    const contentLength = request.headers.get('content-length');
    
    // Check for suspicious Flight protocol patterns (React2Shell exploit indicators)
    if (contentLength && parseInt(contentLength) > 100000) {
      logSuspiciousRequest(request, 'Large POST body detected');
    }
    
    // Check for suspicious content types that might indicate Flight protocol abuse
    if (contentType.includes('text/plain') && request.nextUrl.pathname.includes('/_next')) {
      logSuspiciousRequest(request, 'Suspicious content type for Next.js internal route');
    }
  }

  // Exclude auth callback from middleware
  if (request.nextUrl.pathname.startsWith('/auth/callback')) {
    return NextResponse.next();
  }

  // Handle Supabase Auth
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        },
      },
    }
  );

  // Refresh session
  const { data: { user } } = await supabase.auth.getUser();

  // Protect routes
  const pathname = request.nextUrl.pathname;
  const protectedRoutes = ['/notebook', '/quiz'];
  
  const isProtectedRoute = protectedRoutes.some(route => 
    pathname === route || pathname.startsWith(`${route}/`)
  );

  if (isProtectedRoute && !user) {
    // Redirect to login
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  // Redirect logged in users away from login page
  if ((pathname === '/login' || pathname === '/auth/login') && user) {
    const url = request.nextUrl.clone();
    url.pathname = '/notebook';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)']
};
