import { requireAuth } from '@/lib/auth/session'
import { leads } from '@/lib/db/collections'
import { failAuth, handler, ok } from '@/lib/http/respond'

export const GET = handler(async () => {
  const auth = await requireAuth()
  if (!auth.ok) {
    return failAuth(auth.error)
  }
  const all = await leads().find({}).sort({ name: 1 }).toArray()
  return ok({ leads: all })
})
