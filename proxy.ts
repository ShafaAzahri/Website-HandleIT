import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { decrypt } from '@/lib/session'

/**
 * Auth guard for all /admin/** routes.
 *
 * - /admin/login is always allowed through (no session required)
 * - All other /admin/** paths require a valid session cookie
 * - Unauthenticated requests are redirected to /admin/login?returnTo={originalPath}
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Always allow the login page through — no session check needed
  if (pathname === '/admin/login') {
    return NextResponse.next()
  }

  // Read the session cookie
  const sessionToken = request.cookies.get('session')?.value

  // Verify the session
  const session = await decrypt(sessionToken)

  if (!session) {
    // Build the redirect URL, preserving the original path as returnTo
    const loginUrl = new URL('/admin/login', request.url)
    loginUrl.searchParams.set('returnTo', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Valid session — allow the request through
  return NextResponse.next()
}

export const config = {
  matcher: '/admin/:path*',
}
