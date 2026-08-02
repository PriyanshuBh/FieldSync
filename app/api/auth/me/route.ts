import { ObjectId } from 'mongodb'
import { requireAuth } from '@/lib/auth/session'
import { users } from '@/lib/db/collections'
import { fail, failAuth, handler, ok } from '@/lib/http/respond'

export const GET = handler(async () => {
  const auth = await requireAuth()
  if (!auth.ok) {
    return failAuth(auth.error)
  }
  const user = await users().findOne(
    { _id: new ObjectId(auth.auth.userId) },
    { projection: { passwordHash: 0 } },
  )
  if (!user) {
    return fail(401, 'UNAUTHENTICATED', 'Sign in required')
  }
  return ok({ user: { id: user._id.toHexString(), name: user.name, email: user.email, role: user.role } })
})
