import { ObjectId } from 'mongodb'
import type { NextRequest } from 'next/server'
import { requireRole } from '@/lib/auth/session'
import { daySessions } from '@/lib/db/collections'
import { dayRangeIST } from '@/lib/export/month'
import { fail, failAuth, handler, ok } from '@/lib/http/respond'
import { dateSchema } from '@/lib/validation/schemas'

export const GET = handler(async (req: NextRequest) => {
  const auth = await requireRole('associate')
  if (!auth.ok) {
    return failAuth(auth.error)
  }
  const filter: Record<string, unknown> = { userId: new ObjectId(auth.auth.userId) }
  const date = req.nextUrl.searchParams.get('date')
  if (date !== null) {
    const parsed = dateSchema.safeParse(date)
    if (!parsed.success) {
      return fail(400, 'VALIDATION', 'date must be YYYY-MM-DD')
    }
    const { start, end } = dayRangeIST(parsed.data)
    filter.startedAt = { $gte: start, $lt: end }
  }
  const sessions = await daySessions().find(filter).sort({ startedAt: -1 }).limit(100).toArray()
  return ok({ sessions })
})
