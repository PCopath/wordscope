import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

/**
 * `next` parametresini güvenli, site-içi bir relatif path'e sınırlar.
 * `//evil.com`, `/\evil.com`, `https://evil.com` gibi açık yönlendirme (open redirect)
 * denemelerini engeller; yalnızca tek `/` ile başlayan relatif yolları kabul eder.
 */
function sanitizeNext(next: string | null): string {
  if (!next) return '/'
  // Tek "/" ile başlamalı; "//" veya "/\" ile başlayan protokol-relatif URL'leri reddet
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) {
    return '/'
  }
  return next
}

/**
 * x-forwarded-host header'ının güvenilir olup olmadığını doğrular.
 * Header client tarafından sahtelenebileceği için yalnızca izin verilen
 * host'lara (request origin'i + opsiyonel NEXT_PUBLIC_SITE_URL) izin veririz.
 */
function isAllowedHost(forwardedHost: string, originHost: string): boolean {
  if (forwardedHost === originHost) return true
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  if (siteUrl) {
    try {
      if (forwardedHost === new URL(siteUrl).host) return true
    } catch {
      // geçersiz env, yok say
    }
  }
  return false
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const error = searchParams.get('error')
  const errorDescription = searchParams.get('error_description')


  // if "next" is in param, use it as the redirect URL (sanitized to a same-site path)
  const next = sanitizeNext(searchParams.get('next'))

  if (error) {
    return NextResponse.redirect(`${origin}/auth/auth-code-error?error=${error}&description=${errorDescription}`)
  }

  if (code) {
    const supabase = await createClient()
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
    
    if (exchangeError) {
      return NextResponse.redirect(`${origin}/auth/auth-code-error?error=exchange_failed`)
    }
    
    
    const forwardedHost = request.headers.get('x-forwarded-host') // original origin before load balancer
    const isLocalEnv = process.env.NODE_ENV === 'development'
    if (isLocalEnv) {
      // we can be sure that there is no load balancer in between, so no need to watch for X-Forwarded-Host
      return NextResponse.redirect(`${origin}${next}`)
    } else if (forwardedHost && isAllowedHost(forwardedHost, new URL(origin).host)) {
      return NextResponse.redirect(`https://${forwardedHost}${next}`)
    } else {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/auth-code-error?error=no_code`)
}
