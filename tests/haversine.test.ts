import { describe, expect, it } from 'vitest'
import { haversineKm, haversineProvider } from '@/lib/distance/haversine'

const DELHI = { lat: 28.7041, lng: 77.1025 }
const MUMBAI = { lat: 19.076, lng: 72.8777 }
const CHARMINAR = { lat: 17.3616, lng: 78.4747 }
const GOLCONDA = { lat: 17.3833, lng: 78.4011 }

describe('haversineKm', () => {
  it('returns 0 for identical points', () => {
    expect(haversineKm(DELHI, DELHI)).toBe(0)
  })
  it('matches known Delhi–Mumbai great-circle distance (~1153 km)', () => {
    expect(haversineKm(DELHI, MUMBAI)).toBeGreaterThan(1130)
    expect(haversineKm(DELHI, MUMBAI)).toBeLessThan(1175)
  })
  it('matches known short hop Charminar–Golconda (~8 km)', () => {
    expect(haversineKm(CHARMINAR, GOLCONDA)).toBeGreaterThan(7)
    expect(haversineKm(CHARMINAR, GOLCONDA)).toBeLessThan(9)
  })
  it('is symmetric', () => {
    expect(haversineKm(DELHI, MUMBAI)).toBeCloseTo(haversineKm(MUMBAI, DELHI), 10)
  })
})

describe('haversineProvider', () => {
  it('wraps haversineKm in the DistanceProvider shape', async () => {
    const result = await haversineProvider.getRoute(CHARMINAR, GOLCONDA)
    expect(result).toMatchObject({ ok: true })
    if (result.ok) expect(result.km).toBeCloseTo(haversineKm(CHARMINAR, GOLCONDA), 10)
  })
})
