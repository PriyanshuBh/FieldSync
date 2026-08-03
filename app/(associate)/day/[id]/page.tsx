'use client'

import dynamic from 'next/dynamic'
import { use, useEffect, useState } from 'react'
import { Timeline } from '@/components/Timeline'
import { api } from '@/lib/client/api'
import { fmtDate, fmtKm } from '@/lib/client/format'
import type { DayDetailDto } from '@/lib/client/types'

const RouteMap = dynamic(() => import('@/components/RouteMap'), { ssr: false })

export default function DayDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [day, setDay] = useState<DayDetailDto | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void api<DayDetailDto>(`/api/days/${id}`).then((res) => {
      if (res.ok) {
        setDay(res.data)
      } else {
        setError(res.message)
      }
    })
  }, [id])

  if (error) {
    return (
      <div className="rounded-xl border border-[#c64545]/20 bg-[#c64545]/10 p-4 text-xs font-medium text-[#c64545]">
        {error}
      </div>
    )
  }
  if (!day) {
    return (
      <div className="flex h-48 items-center justify-center font-mono text-xs text-[#6c6a64]">
        <span className="h-2 w-2 animate-ping rounded-full bg-[#cc785c]" />
        Loading day session details...
      </div>
    )
  }

  const { session, timeline } = day
  const stops = timeline.map((entry) => ({
    lat: entry.point.lat,
    lng: entry.point.lng,
    label: entry.type === 'activity' ? (entry.leadName ?? 'Meeting') : entry.type === 'start' ? 'Start' : 'End',
  }))
  const usedFallback = session.segments.some((seg) => seg.provider === 'haversine' && seg.distanceKm > 0)

  return (
    <main className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-[#141413]">{fmtDate(session.startedAt)}</h1>
          <p className="text-xs text-[#6c6a64]">Day session overview</p>
        </div>
        {session.autoClosed && (
          <span className="rounded-full border border-[#e8a55a]/30 bg-[#e8a55a]/15 px-3 py-1 font-mono text-xs font-semibold text-[#a9583e]">
            Auto-Closed
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e6dfd8] bg-[#efe9de] p-5 shadow-sm">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6c6a64]">Total Distance</span>
          <div className="font-serif text-3xl text-[#141413]">{fmtKm(session.totalDistanceKm)}</div>
        </div>
        <div className="text-right">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6c6a64]">Recorded Legs</span>
          <div className="font-mono text-sm font-semibold text-[#3d3d3a]">{session.segments.length} segments</div>
        </div>
      </div>

      {usedFallback && (
        <div className="rounded-lg border border-[#e6dfd8] bg-[#efe9de]/40 p-3 text-xs text-[#6c6a64]">
          ℹ Some legs utilized straight-line calculation during OSRM routing timeouts.
        </div>
      )}

      <div className="space-y-3">
        <h2 className="font-serif text-xl text-[#141413]">Route Map</h2>
        <RouteMap segments={session.segments} stops={stops} />
      </div>

      <div className="space-y-4 pt-4 border-t border-[#e6dfd8]">
        <h2 className="font-serif text-xl text-[#141413]">Timeline Activity</h2>
        <Timeline entries={timeline} segments={session.segments} />
      </div>
    </main>
  )
}
