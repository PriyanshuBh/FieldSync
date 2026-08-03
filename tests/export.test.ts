import { describe, expect, it } from 'vitest'
import { toCsv } from '@/lib/export/csv'
import { dayRangeIST, monthRangeIST } from '@/lib/export/month'

describe('monthRangeIST', () => {
  it('converts IST month start and end to UTC half-open range', () => {
    const range = monthRangeIST('2026-07')
    expect(range.start.toISOString()).toBe('2026-06-30T18:30:00.000Z')
    expect(range.end.toISOString()).toBe('2026-07-31T18:30:00.000Z')
  })
})

describe('dayRangeIST', () => {
  it('converts single IST date to UTC half-open range', () => {
    const range = dayRangeIST('2026-07-09')
    expect(range.start.toISOString()).toBe('2026-07-08T18:30:00.000Z')
    expect(range.end.toISOString()).toBe('2026-07-09T18:30:00.000Z')
  })
})

describe('toCsv', () => {
  it('formats rows with correct headers and quotes fields containing commas', () => {
    const rows = [
      { name: 'Asha Reddy', email: 'asha@fieldsync.test', daysWorked: 12, totalKm: 143.456 },
      { name: 'Rao, "RK" Kumar', email: 'rk@fieldsync.test', daysWorked: 1, totalKm: 5 },
    ]
    const csv = toCsv(rows)
    const lines = csv.trim().split('\n')
    expect(lines[0]).toBe('Associate,Email,Days Worked,Total Distance (km)')
    expect(lines[1]).toBe('Asha Reddy,asha@fieldsync.test,12,143.46')
    expect(lines[2]).toBe('"Rao, ""RK"" Kumar",rk@fieldsync.test,1,5.00')
  })
})
