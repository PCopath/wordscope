import { createServerClient } from '@supabase/ssr';
import { NextRequest } from 'next/server';

/**
 * Reads the Supabase session from request cookies without a network call.
 * Uses getSession() (local JWT decode, ~1-2ms) rather than getUser() (network call).
 * Sufficient for protecting API routes against unauthenticated access.
 */
export async function getSessionFromRequest(request: NextRequest) {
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

  const { data: { session } } = await supabase.auth.getSession();
  return session;
}
