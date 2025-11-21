import createMiddleware from 'next-intl/middleware';
import { type NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { locales, defaultLocale, type Locale } from './i18n';

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: 'always'
});

export async function middleware(request: NextRequest) {
  // Exclude auth callback from intl middleware to prevent redirect to /[locale]/auth/callback
  // which would 404 because the route handler is at src/app/auth/callback/route.ts
  if (request.nextUrl.pathname.startsWith('/auth/callback')) {
    return NextResponse.next();
  }

  // 1. Handle i18n routing
  const response = intlMiddleware(request);

  // 2. Handle Supabase Auth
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
          
          // Update the intl response with auth cookies
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  );

  // Refresh session
  const { data: { user } } = await supabase.auth.getUser();

  // 3. Protect routes
  // Note: pathname includes locale now e.g. /en/notebook
  const pathname = request.nextUrl.pathname;
  
  // Helper to remove locale
  const getPathWithoutLocale = (path: string) => {
    const parts = path.split('/');
    // parts[0] is empty, parts[1] is locale
    if (parts[1] && locales.includes(parts[1] as Locale)) {
      return '/' + parts.slice(2).join('/');
    }
    return path;
  };
  
  const pathWithoutLocale = getPathWithoutLocale(pathname);
  
  // Protected routes
  const protectedRoutes = ['/notebook', '/quiz'];
  
  const isProtectedRoute = protectedRoutes.some(route => 
    pathWithoutLocale === route || pathWithoutLocale.startsWith(`${route}/`)
  );

  if (isProtectedRoute && !user) {
    // Redirect to login
    const locale = pathname.split('/')[1];
    const targetLocale = (locale && locales.includes(locale as Locale)) ? locale : defaultLocale;
    
    const url = request.nextUrl.clone();
    url.pathname = `/${targetLocale}/login`;
    return NextResponse.redirect(url);
  }

  // Redirect logged in users away from login page
  if ((pathWithoutLocale === '/login' || pathWithoutLocale === '/auth/login') && user) {
    const locale = pathname.split('/')[1];
    const targetLocale = (locale && locales.includes(locale as Locale)) ? locale : defaultLocale;
    
    const url = request.nextUrl.clone();
    url.pathname = `/${targetLocale}/notebook`;
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)']
};
