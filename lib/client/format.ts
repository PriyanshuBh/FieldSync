/** 2 dp presentation rounding — the only place distance is rounded. */
export function fmtKm(km: number): string {
  return `${km.toFixed(2)} km`
}

export function fmtTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })
}
