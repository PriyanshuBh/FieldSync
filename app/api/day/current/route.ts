import { requireRole } from '@/lib/auth/session'
import { failAuth, handler, ok } from '@/lib/http/respond'
import { findOpenDay } from '@/lib/services/day'
import { assembleTimeline } from '@/lib/services/timeline'

export const GET = handler(async () => {
  const auth = await requireRole('associate')
  if (!auth.ok) {
    return failAuth(auth.error)
  }
  const session = await findOpenDay(auth.auth.userId)
  if (!session) {
    return ok(null)
  }
  return ok({ session, timeline: await assembleTimeline(session) })
})
