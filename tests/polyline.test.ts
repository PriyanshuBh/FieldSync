import { describe, expect, it } from 'vitest'
import { decodePolyline } from '@/lib/geo/polyline'

describe('decodePolyline', () => {
  it('decodes the canonical Google example', () => {
    // Documented example from Google's polyline algorithm spec
    const points = decodePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@')
    expect(points).toEqual([
      [38.5, -120.2],
      [40.7, -120.95],
      [43.252, -126.453],
    ])
  })
  it('returns empty array for empty string', () => {
    expect(decodePolyline('')).toEqual([])
  })
})
