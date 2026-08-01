import { NextResponse, type NextRequest } from 'next/server'
import { log } from '@/lib/log'

/** Success envelope: { data }. */
export function ok<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ data }, { status })
}

/** Error envelope: { error: { code, message, details? } }. Generic messages only — no internals. */
export function fail(status: number, code: string, message: string, details?: unknown): NextResponse {
  return NextResponse.json(
    { error: { code, message, ...(details !== undefined ? { details } : {}) } },
    { status },
  )
}

/** Maps an auth failure discriminant to 401/403. */
export function failAuth(error: 'unauthenticated' | 'forbidden'): NextResponse {
  return error === 'unauthenticated'
    ? fail(401, 'UNAUTHENTICATED', 'Sign in required')
    : fail(403, 'FORBIDDEN', 'You do not have access to this resource')
}

type RouteContext = { params: Promise<Record<string, string>> }

/** Wraps a route handler: unexpected throws are logged and become a generic 500. */
export function handler(
  fn: (req: NextRequest, ctx: RouteContext) => Promise<NextResponse | Response>,
): (req: NextRequest, ctx: RouteContext) => Promise<NextResponse | Response> {
  return async (req, ctx) => {
    try {
      return await fn(req, ctx)
    } catch (err) {
      log.error('unhandled route error', {
        path: req.nextUrl.pathname,
        error: err instanceof Error ? err.message : String(err),
      })
      return fail(500, 'INTERNAL', 'Something went wrong')
    }
  }
}
