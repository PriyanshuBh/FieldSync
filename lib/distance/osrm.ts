import type { DistanceProvider } from './types'

const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving'
const TIMEOUT_MS = 5000

interface OsrmResponse {
  code: string
  routes?: { distance: number; geometry: string }[]
}

/** Road distance via the public OSRM demo server. Coordinates are lng,lat per OSRM convention. */
export const osrmProvider: DistanceProvider = {
  name: 'osrm',
  async getRoute(from, to) {
    const url = `${OSRM_BASE}/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=polyline`
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
      if (!res.ok) {
        return { ok: false, error: `OSRM HTTP ${res.status}` }
      }
      const body = (await res.json()) as OsrmResponse
      const route = body.routes?.[0]
      if (body.code !== 'Ok' || !route) {
        return { ok: false, error: `OSRM code ${body.code}` }
      }
      return { ok: true, km: route.distance / 1000, geometry: route.geometry }
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'OSRM request failed' }
    }
  },
}
