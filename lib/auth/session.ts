import { cookies } from 'next/headers'
import { verifyToken, type AuthClaims } from './jwt'
import type { Role } from '@/lib/db/types'

export const TOKEN_COOKIE = 'token'

export type AuthResult =
  | { ok: true; auth: AuthClaims }
  | { ok: false; error: 'unauthenticated' | 'forbidden' }

/** Reads + verifies the JWT cookie. Works in route handlers and server components. */
export async function requireAuth(): Promise<AuthResult> {
  const store = await cookies()
  const token = store.get(TOKEN_COOKIE)?.value
  if (!token) {
    return { ok: false, error: 'unauthenticated' }
  }
  const verified = await verifyToken(token)
  if (!verified.ok) {
    return { ok: false, error: 'unauthenticated' }
  }
  return { ok: true, auth: verified.claims }
}

/** requireAuth + role check. Wrong role → 'forbidden'. */
export async function requireRole(role: Role): Promise<AuthResult> {
  const result = await requireAuth()
  if (!result.ok) {
    return result
  }
  if (result.auth.role !== role) {
    return { ok: false, error: 'forbidden' }
  }
  return result
}
