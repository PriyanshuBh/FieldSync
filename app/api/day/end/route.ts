import type { NextRequest } from 'next/server'
import { requireRole } from '@/lib/auth/session'
import { fail, failAuth, handler, ok } from '@/lib/http/respond'
import { endDay } from '@/lib/services/day'
import { endDaySchema, zodDetails } from '@/lib/validation/schemas'

export const POST = handler(async (req: NextRequest) => {
  const auth = await requireRole('associate')
  if (!auth.ok) {
    return failAuth(auth.error)
  }
  const parsed = endDaySchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return fail(400, 'VALIDATION', 'Invalid input', zodDetails(parsed.error))
  }
  const result = await endDay(auth.auth.userId, parsed.data.location)
  if (!result.ok) {
    return fail(409, 'NO_OPEN_DAY', 'There is no open day to end.')
  }
  return ok({ session: result.session })
})
