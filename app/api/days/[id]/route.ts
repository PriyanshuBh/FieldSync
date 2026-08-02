import type { NextRequest } from 'next/server'
import { requireRole } from '@/lib/auth/session'
import { fail, failAuth, handler, ok } from '@/lib/http/respond'
import { getDayDetail } from '@/lib/services/timeline'

export const GET = handler(async (_req: NextRequest, ctx) => {
  const auth = await requireRole('associate')
  if (!auth.ok) {
    return failAuth(auth.error)
  }
  const { id } = await ctx.params
  const result = await getDayDetail(id, auth.auth.userId)
  if (!result.ok) {
    return result.error === 'NOT_FOUND'
      ? fail(404, 'NOT_FOUND', 'Day not found.')
      : fail(403, 'FORBIDDEN', 'You do not have access to this resource')
  }
  return ok({ session: result.session, timeline: result.timeline })
})
