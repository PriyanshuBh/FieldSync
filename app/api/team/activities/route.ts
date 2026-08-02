import type { NextRequest } from 'next/server'
import { requireRole } from '@/lib/auth/session'
import { fail, failAuth, handler, ok } from '@/lib/http/respond'
import { listTeamActivities } from '@/lib/services/team'
import { dateSchema } from '@/lib/validation/schemas'

export const GET = handler(async (req: NextRequest) => {
  const auth = await requireRole('branch_head')
  if (!auth.ok) {
    return failAuth(auth.error)
  }
  const params = req.nextUrl.searchParams
  const filters: { from?: string; to?: string; associateId?: string } = {}
  for (const key of ['from', 'to'] as const) {
    const value = params.get(key)
    if (value !== null) {
      const parsed = dateSchema.safeParse(value)
      if (!parsed.success) {
        return fail(400, 'VALIDATION', `${key} must be YYYY-MM-DD`)
      }
      filters[key] = parsed.data
    }
  }
  const associateId = params.get('associateId')
  if (associateId !== null) {
    filters.associateId = associateId
  }
  const result = await listTeamActivities(auth.auth.userId, filters)
  if (!result.ok) {
    return fail(403, 'FORBIDDEN', 'You do not have access to this resource')
  }
  return ok({ activities: result.activities })
})
