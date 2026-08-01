import type { DistanceProvider, LatLng } from './types'

const EARTH_RADIUS_KM = 6371

/** Great-circle (straight-line) distance between two points in km. */
export function haversineKm(from: LatLng, to: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(to.lat - from.lat)
  const dLng = toRad(to.lng - from.lng)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a))
}

/** Fallback provider: no I/O, under-reports road distance (documented in README). */
export const haversineProvider: DistanceProvider = {
  name: 'haversine',
  async getRoute(from, to) {
    return { ok: true, km: haversineKm(from, to) }
  },
}
