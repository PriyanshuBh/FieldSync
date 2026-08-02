import type { NextRequest } from 'next/server'
import { signToken } from '@/lib/auth/jwt'
import { verifyPassword } from '@/lib/auth/password'
import { TOKEN_COOKIE } from '@/lib/auth/session'
import { users } from '@/lib/db/collections'
import { fail, handler, ok } from '@/lib/http/respond'
import { loginSchema, zodDetails } from '@/lib/validation/schemas'

const SEVEN_DAYS_S = 60 * 60 * 24 * 7

export const POST = handler(async (req: NextRequest) => {
  const body = await req.json().catch(() => null)
  const parsed = loginSchema.safeParse(body)
  if (!parsed.success) {
    return fail(400, 'VALIDATION', 'Invalid input', zodDetails(parsed.error))
  }
  const user = await users().findOne({ email: parsed.data.email.toLowerCase() })
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return fail(401, 'INVALID_CREDENTIALS', 'Incorrect email or password')
  }
  const token = await signToken({ userId: user._id.toHexString(), role: user.role })
  const res = ok({ user: { id: user._id.toHexString(), name: user.name, email: user.email, role: user.role } })
  res.cookies.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SEVEN_DAYS_S,
  })
  return res
})
