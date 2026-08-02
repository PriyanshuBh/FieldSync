import type { NextRequest } from 'next/server'
import { requireRole } from '@/lib/auth/session'
import { fail, failAuth, handler, ok } from '@/lib/http/respond'
import { addActivity } from '@/lib/services/activity'
import { createActivitySchema, zodDetails } from '@/lib/validation/schemas'

export const POST = handler(async (req: NextRequest) => {
  const auth = await requireRole('associate')
  if (!auth.ok) {
    return failAuth(auth.error)
  }
  const parsed = createActivitySchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return fail(400, 'VALIDATION', 'Invalid input', zodDetails(parsed.error))
  }
  const result = await addActivity(auth.auth.userId, parsed.data)
  if (!result.ok) {
    return result.error === 'LEAD_NOT_FOUND'
      ? fail(404, 'LEAD_NOT_FOUND', 'That lead does not exist.')
      : fail(409, 'NO_OPEN_DAY', 'Start your day before logging an activity.')
  }
  return ok({ activity: result.activity, session: result.session }, 201)
})
