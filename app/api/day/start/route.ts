import type { NextRequest } from 'next/server'
import { requireRole } from '@/lib/auth/session'
import { fail, failAuth, handler, ok } from '@/lib/http/respond'
import { startDay } from '@/lib/services/day'
import { startDaySchema, zodDetails } from '@/lib/validation/schemas'

export const POST = handler(async (req: NextRequest) => {
  const auth = await requireRole('associate')
  if (!auth.ok) {
    return failAuth(auth.error)
  }
  const parsed = startDaySchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    return fail(400, 'VALIDATION', 'Invalid input', zodDetails(parsed.error))
  }
  const result = await startDay(auth.auth.userId, parsed.data.location, parsed.data.tzOffsetMinutes)
  if (!result.ok) {
    return fail(409, 'OPEN_DAY_EXISTS', 'You already have an open day. End or close it first.')
  }
  return ok({ session: result.session }, 201)
})
