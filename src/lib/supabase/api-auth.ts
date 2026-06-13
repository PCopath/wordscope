import { createServerClient } from '@supabase/ssr';
import { NextRequest } from 'next/server';

/**
 * Authenticates a request by validating the Supabase auth token.
 *
 * Uses getUser(), which revalidates the JWT against the Supabase Auth server,
 * rather than getSession(), which only decodes the cookie locally and is NOT
 * safe to trust on the server (the cookie could be forged/tampered). This
 * prevents unauthenticated callers from forging a session cookie to abuse the
 * paid API endpoints. Returns the authenticated user, or null if invalid.
 */
export async function getUserFromRequest(request: NextRequest) {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll() {
          // No-op — cannot set cookies on the request object in Route Handlers
        },
      },
    }
  );

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error) return null;
  return user;
}
