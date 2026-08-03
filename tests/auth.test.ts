process.env.JWT_SECRET = 'test-secret-not-for-production'

import { describe, expect, it } from 'vitest'
import { signToken, verifyToken } from '@/lib/auth/jwt'
import { hashPassword, verifyPassword } from '@/lib/auth/password'

describe('password hashing', () => {
  it('verifies the correct password and rejects a wrong one', async () => {
    const hash = await hashPassword('s3cret!')
    expect(hash).not.toContain('s3cret!')
    expect(await verifyPassword('s3cret!', hash)).toBe(true)
    expect(await verifyPassword('wrong', hash)).toBe(false)
  })
})

describe('jwt', () => {
  it('round-trips claims', async () => {
    const token = await signToken({ userId: '64b1f0c2a1b2c3d4e5f60708', role: 'associate' })
    const result = await verifyToken(token)
    expect(result).toEqual({ ok: true, claims: { userId: '64b1f0c2a1b2c3d4e5f60708', role: 'associate' } })
  })
  it('rejects a tampered token', async () => {
    const token = await signToken({ userId: '64b1f0c2a1b2c3d4e5f60708', role: 'associate' })
    expect(await verifyToken(token.slice(0, -2) + 'xx')).toEqual({ ok: false })
  })
  it('rejects garbage', async () => {
    expect(await verifyToken('not-a-jwt')).toEqual({ ok: false })
  })
})
