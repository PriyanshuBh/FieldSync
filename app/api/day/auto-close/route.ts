import { requireRole } from '@/lib/auth/session'
import { fail, failAuth, handler, ok } from '@/lib/http/respond'
import { autoCloseDay } from '@/lib/services/day'

export const POST = handler(async () => {
  const auth = await requireRole('associate')
  if (!auth.ok) {
    return failAuth(auth.error)
  }
  const result = await autoCloseDay(auth.auth.userId)
  if (!result.ok) {
    return fail(409, 'NO_OPEN_DAY', 'There is no open day to close.')
  }
  return ok({ session: result.session })
})
