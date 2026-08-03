import { describe, expect, it } from 'vitest'
import {
  createActivitySchema,
  dateSchema,
  geoPointSchema,
  monthSchema,
  startDaySchema,
} from '@/lib/validation/schemas'

const POINT = { lat: 17.44, lng: 78.39, accuracy: 12, capturedAt: '2026-07-01T04:05:00.000Z' }

describe('geoPointSchema', () => {
  it('accepts a valid point and coerces capturedAt to Date', () => {
    const parsed = geoPointSchema.parse(POINT)
    expect(parsed.capturedAt).toBeInstanceOf(Date)
  })
  it('rejects out-of-range coordinates', () => {
    expect(geoPointSchema.safeParse({ ...POINT, lat: 91 }).success).toBe(false)
    expect(geoPointSchema.safeParse({ ...POINT, lng: -181 }).success).toBe(false)
  })
})

describe('startDaySchema', () => {
  it('requires location and a plausible tz offset', () => {
    expect(startDaySchema.safeParse({ location: POINT, tzOffsetMinutes: 330 }).success).toBe(true)
    expect(startDaySchema.safeParse({ location: POINT, tzOffsetMinutes: 9000 }).success).toBe(false)
  })
})

describe('createActivitySchema', () => {
  it('rejects notes over 2000 chars and malformed leadId', () => {
    const base = { leadId: '64b1f0c2a1b2c3d4e5f60708', notes: 'met the client', location: POINT }
    expect(createActivitySchema.safeParse(base).success).toBe(true)
    expect(createActivitySchema.safeParse({ ...base, notes: 'x'.repeat(2001) }).success).toBe(false)
    expect(createActivitySchema.safeParse({ ...base, leadId: 'nope' }).success).toBe(false)
  })
})

describe('month/date params', () => {
  it('validates YYYY-MM and YYYY-MM-DD', () => {
    expect(monthSchema.safeParse('2026-07').success).toBe(true)
    expect(monthSchema.safeParse('2026-13').success).toBe(false)
    expect(dateSchema.safeParse('2026-07-15').success).toBe(true)
    expect(dateSchema.safeParse('15-07-2026').success).toBe(false)
  })
})
