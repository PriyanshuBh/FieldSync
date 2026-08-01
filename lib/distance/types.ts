export interface LatLng {
  lat: number
  lng: number
}

export type DistanceResult =
  | { ok: true; km: number; geometry?: string }
  | { ok: false; error: string }

/** A road/straight-line distance source. `geometry` is an encoded polyline when available. */
export interface DistanceProvider {
  name: 'osrm' | 'haversine'
  getRoute(from: LatLng, to: LatLng): Promise<DistanceResult>
}
