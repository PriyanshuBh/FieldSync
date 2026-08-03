'use client'

import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip } from 'react-leaflet'
import type { LatLngBoundsExpression } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { SegmentDto } from '@/lib/client/types'
import { decodePolyline } from '@/lib/geo/polyline'

export interface MapStop {
  lat: number
  lng: number
  label: string
}

/** Day route: road polylines where OSRM geometry exists, dashed straight lines otherwise. */
export default function RouteMap({ segments, stops }: { segments: SegmentDto[]; stops: MapStop[] }) {
  if (stops.length === 0) {
    return null
  }
  const lats = stops.map((s) => s.lat)
  const lngs = stops.map((s) => s.lng)
  const bounds: LatLngBoundsExpression = [
    [Math.min(...lats) - 0.005, Math.min(...lngs) - 0.005],
    [Math.max(...lats) + 0.005, Math.max(...lngs) + 0.005],
  ]
  return (
    <div className="overflow-hidden rounded-xl border border-[#e6dfd8] shadow-sm">
      <MapContainer bounds={bounds} scrollWheelZoom={false} className="z-0 h-80 w-full">
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {segments.map((seg, i) => (
          <Polyline
            key={i}
            positions={
              seg.geometry
                ? decodePolyline(seg.geometry)
                : [
                    [seg.from.lat, seg.from.lng],
                    [seg.to.lat, seg.to.lng],
                  ]
            }
            pathOptions={{ color: '#cc785c', weight: 4, dashArray: seg.geometry ? undefined : '6 6' }}
          />
        ))}
        {stops.map((stop, i) => (
          <CircleMarker
            key={i}
            center={[stop.lat, stop.lng]}
            radius={7}
            pathOptions={{ color: '#141413', fillColor: '#faf9f5', fillOpacity: 1, weight: 3 }}
          >
            <Tooltip className="font-serif">{stop.label}</Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  )
}
