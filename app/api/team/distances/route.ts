import type { NextRequest } from 'next/server'
import { requireRole } from '@/lib/auth/session'
import { fail, failAuth, handler, ok } from '@/lib/http/respond'
import { dailyDistances } from '@/lib/services/team'
import { dateSchema } from '@/lib/validation/schemas'

export const GET = handler(async (req: NextRequest) => {
  const auth = await requireRole('branch_head')
  if (!auth.ok) {
    return failAuth(auth.error)
  }
  const parsed = dateSchema.safeParse(req.nextUrl.searchParams.get('date'))
  if (!parsed.success) {
    return fail(400, 'VALIDATION', 'date must be YYYY-MM-DD')
  }
  return ok({ distances: await dailyDistances(auth.auth.userId, parsed.data) })
})
