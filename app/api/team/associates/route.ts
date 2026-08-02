import type { NextRequest } from 'next/server'
import { requireRole } from '@/lib/auth/session'
import { failAuth, handler, ok } from '@/lib/http/respond'
import { listAssociates } from '@/lib/services/team'

export const GET = handler(async (req: NextRequest) => {
  const auth = await requireRole('branch_head')
  if (!auth.ok) {
    return failAuth(auth.error)
  }
  const search = req.nextUrl.searchParams.get('search') ?? undefined
  return ok({ associates: await listAssociates(auth.auth.userId, search) })
})
