export interface ExportRow {
  name: string
  email: string
  daysWorked: number
  totalKm: number
}

function escapeCell(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value
}

/** Renders the monthly reimbursement CSV. Distance rounded to 2 dp here — presentation layer. */
export function toCsv(rows: ExportRow[]): string {
  const header = 'Associate,Email,Days Worked,Total Distance (km)'
  const lines = rows.map((r) =>
    [escapeCell(r.name), escapeCell(r.email), String(r.daysWorked), r.totalKm.toFixed(2)].join(','),
  )
  return [header, ...lines].join('\n') + '\n'
}
