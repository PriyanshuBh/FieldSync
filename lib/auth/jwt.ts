import { SignJWT, jwtVerify } from 'jose'
import type { Role } from '@/lib/db/types'

export interface AuthClaims {
  userId: string
  role: Role
}

function secret(): Uint8Array {
  const value = process.env.JWT_SECRET
  if (!value) {
    throw new Error('JWT_SECRET is not set')
  }
  return new TextEncoder().encode(value)
}

/** Signs a 7-day HS256 JWT carrying { sub: userId, role }. */
export async function signToken(claims: AuthClaims): Promise<string> {
  return new SignJWT({ role: claims.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(claims.userId)
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret())
}

/** Verifies a JWT; any failure (tamper, expiry, shape) returns { ok: false }. */
export async function verifyToken(token: string): Promise<{ ok: true; claims: AuthClaims } | { ok: false }> {
  try {
    const { payload } = await jwtVerify(token, secret())
    const role = payload.role
    if (typeof payload.sub !== 'string' || (role !== 'associate' && role !== 'branch_head')) {
      return { ok: false }
    }
    return { ok: true, claims: { userId: payload.sub, role } }
  } catch {
    return { ok: false }
  }
}
