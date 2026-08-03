import { NextResponse, type NextRequest } from 'next/server'
import { verifyToken } from '@/lib/auth/jwt'

/**
 * Page-level authentication and role-based UX redirects.
 * Verifies JWT validity to prevent redirect loops from invalid/stale cookies.
 */
export async function middleware(req: NextRequest) {
  const isLogin = req.nextUrl.pathname.startsWith('/login')
  const token = req.cookies.get('token')?.value
  const auth = token ? await verifyToken(token) : { ok: false as const }

  if (!isLogin && !auth.ok) {
    return NextResponse.redirect(new URL('/login', req.url))
  }
  if (isLogin && auth.ok) {
    return NextResponse.redirect(new URL(auth.claims.role === 'associate' ? '/day' : '/team', req.url))
  }
  return NextResponse.next()
}

export const config = { matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'] }
