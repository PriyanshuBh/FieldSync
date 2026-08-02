export const IST_OFFSET_MINUTES = 330 // UTC+05:30, no DST

/** Half-open UTC range [start, end) covering a calendar month in IST. */
export function monthRangeIST(month: string): { start: Date; end: Date } {
  const [y, m] = month.split('-').map(Number)
  return {
    start: new Date(Date.UTC(y, m - 1, 1) - IST_OFFSET_MINUTES * 60_000),
    end: new Date(Date.UTC(y, m, 1) - IST_OFFSET_MINUTES * 60_000),
  }
}

/** Half-open UTC range [start, end) covering one calendar day in IST. */
export function dayRangeIST(date: string): { start: Date; end: Date } {
  const [y, m, d] = date.split('-').map(Number)
  return {
    start: new Date(Date.UTC(y, m - 1, d) - IST_OFFSET_MINUTES * 60_000),
    end: new Date(Date.UTC(y, m - 1, d + 1) - IST_OFFSET_MINUTES * 60_000),
  }
}
