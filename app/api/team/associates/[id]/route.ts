import type { NextRequest } from 'next/server'
import { requireRole } from '@/lib/auth/session'
import { fail, failAuth, handler, ok } from '@/lib/http/respond'
import { associateDetail } from '@/lib/services/team'

export const GET = handler(async (_req: NextRequest, ctx) => {
  const auth = await requireRole('branch_head')
  if (!auth.ok) {
    return failAuth(auth.error)
  }
  const { id } = await ctx.params
  const result = await associateDetail(auth.auth.userId, id)
  if (!result.ok) {
    return fail(403, 'FORBIDDEN', 'You do not have access to this resource')
  }
  return ok({ associate: result.associate, days: result.days })
})
