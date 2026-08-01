import { haversineKm, haversineProvider } from './haversine'
import { osrmProvider } from './osrm'
import type { DistanceProvider, LatLng } from './types'

const NEAR_IDENTICAL_KM = 0.01 // ~10 m: GPS jitter, not travel

export interface ResolvedDistance {
  km: number
  provider: 'osrm' | 'haversine'
  geometry?: string
}

/**
 * Road distance with automatic fallback. Tries providers in order (default:
 * OSRM then Haversine); near-identical points short-circuit to 0 km.
 */
export async function resolveDistance(
  from: LatLng,
  to: LatLng,
  providers: DistanceProvider[] = [osrmProvider, haversineProvider],
): Promise<ResolvedDistance> {
  if (haversineKm(from, to) < NEAR_IDENTICAL_KM) {
    return { km: 0, provider: 'haversine' }
  }
  for (const provider of providers) {
    const result = await provider.getRoute(from, to)
    if (result.ok) {
      return { km: result.km, provider: provider.name, geometry: result.geometry }
    }
  }
  return { km: haversineKm(from, to), provider: 'haversine' }
}

/** Sum of leg distances — the invariant a session's totalDistanceKm must always equal. */
export function sumKm(legs: { distanceKm: number }[]): number {
  return legs.reduce((total, leg) => total + leg.distanceKm, 0)
}
