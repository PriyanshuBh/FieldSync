'use client'

import { useCallback, useState } from 'react'
import type { PointDto } from './types'

export type GeoState =
  | { status: 'idle' | 'locating' }
  | { status: 'error'; message: string }
  | { status: 'ready'; point: PointDto }

/**
 * One-shot location capture. Never logs without coordinates: denial and
 * fix failure become explicit error states the UI must handle.
 */
export function useGeolocation(): { state: GeoState; capture: () => Promise<GeoState> } {
  const [state, setState] = useState<GeoState>({ status: 'idle' })

  const capture = useCallback((): Promise<GeoState> => {
    return new Promise((resolve) => {
      const settle = (next: GeoState) => {
        setState(next)
        resolve(next)
      }
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        settle({ status: 'error', message: 'This device does not support location.' })
        return
      }
      setState({ status: 'locating' })
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          settle({
            status: 'ready',
            point: {
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracy: Math.round(pos.coords.accuracy),
              capturedAt: new Date(pos.timestamp).toISOString(),
            },
          }),
        (err) =>
          settle({
            status: 'error',
            message:
              err.code === err.PERMISSION_DENIED
                ? 'Location permission denied. Allow location for this site in your browser settings, then retry.'
                : 'Could not get a location fix. Move to an open area and retry.',
          }),
        { enableHighAccuracy: true, timeout: 10_000, maximumAge: 0 },
      )
    })
  }, [])

  return { state, capture }
}
