export type ApiResult<T> = { ok: true; data: T } | { ok: false; code: string; message: string }

/** Fetch wrapper for our JSON envelope. 401 → redirect to /login (stale/invalid token). */
export async function api<T>(path: string, init?: RequestInit): Promise<ApiResult<T>> {
  const res = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  const body = await res.json().catch(() => null)
  if (res.status === 401 && typeof window !== 'undefined') {
    window.location.assign('/login')
  }
  if (!res.ok) {
    return {
      ok: false,
      code: body?.error?.code ?? 'UNKNOWN',
      message: body?.error?.message ?? 'Request failed',
    }
  }
  return { ok: true, data: body.data as T }
}
