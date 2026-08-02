import type { NextRequest } from 'next/server'
import { requireRole } from '@/lib/auth/session'
import { toCsv } from '@/lib/export/csv'
import { fail, failAuth, handler } from '@/lib/http/respond'
import { monthlyExportRows } from '@/lib/services/team'
import { monthSchema } from '@/lib/validation/schemas'

export const GET = handler(async (req: NextRequest) => {
  const auth = await requireRole('branch_head')
  if (!auth.ok) {
    return failAuth(auth.error)
  }
  const parsed = monthSchema.safeParse(req.nextUrl.searchParams.get('month'))
  if (!parsed.success) {
    return fail(400, 'VALIDATION', 'month must be YYYY-MM')
  }
  const csv = toCsv(await monthlyExportRows(auth.auth.userId, parsed.data))
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="fuel-reimbursement-${parsed.data}.csv"`,
    },
  })
})
