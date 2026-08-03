import { describe, expect, it, vi } from 'vitest'
import type { DistanceProvider } from '@/lib/distance/types'
import { resolveDistance } from '@/lib/distance/resolver'

const A = { lat: 17.4483, lng: 78.3915 }
const B = { lat: 17.4401, lng: 78.3489 }
const A_NUDGED = { lat: 17.44831, lng: 78.39151 } // ~1.5 m from A

function fakeProvider(name: 'osrm' | 'haversine', impl: DistanceProvider['getRoute']): DistanceProvider {
  return { name, getRoute: vi.fn(impl) }
}

describe('resolveDistance', () => {
  it('returns 0 without calling any provider for near-identical points (<10 m)', async () => {
    const osrm = fakeProvider('osrm', async () => ({ ok: true, km: 99 }))
    const result = await resolveDistance(A, A_NUDGED, [osrm])
    expect(result).toEqual({ km: 0, provider: 'haversine' })
    expect(osrm.getRoute).not.toHaveBeenCalled()
  })
  it('uses the first provider that succeeds', async () => {
    const osrm = fakeProvider('osrm', async () => ({ ok: true, km: 5.23, geometry: 'geo' }))
    const result = await resolveDistance(A, B, [osrm])
    expect(result).toEqual({ km: 5.23, provider: 'osrm', geometry: 'geo' })
  })
  it('falls back to the next provider on failure and flags it', async () => {
    const osrm = fakeProvider('osrm', async () => ({ ok: false, error: 'down' }))
    const fallback = fakeProvider('haversine', async () => ({ ok: true, km: 4.1 }))
    const result = await resolveDistance(A, B, [osrm, fallback])
    expect(result).toEqual({ km: 4.1, provider: 'haversine' })
  })
  it('computes haversine directly if every provider fails', async () => {
    const broken = fakeProvider('osrm', async () => ({ ok: false, error: 'down' }))
    const result = await resolveDistance(A, B, [broken])
    expect(result.provider).toBe('haversine')
    expect(result.km).toBeGreaterThan(3)
  })
})

describe('sumKm', () => {
  it('sums leg distances and returns 0 for an empty day', async () => {
    const { sumKm } = await import('@/lib/distance/resolver')
    expect(sumKm([{ distanceKm: 1.2 }, { distanceKm: 0 }, { distanceKm: 3.05 }])).toBeCloseTo(4.25, 10)
    expect(sumKm([])).toBe(0)
  })
})
