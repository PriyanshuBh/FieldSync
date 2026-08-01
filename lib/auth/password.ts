import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 10

/** bcrypt-hashes a plaintext password. */
export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS)
}

/** Constant-time-safe comparison of plaintext against a bcrypt hash. */
export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash)
}
