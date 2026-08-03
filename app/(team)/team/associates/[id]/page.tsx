'use client'

import { use, useEffect, useState } from 'react'
import { api } from '@/lib/client/api'
import { fmtDate, fmtKm, fmtTime } from '@/lib/client/format'
import type { AssociateDto, SessionDto } from '@/lib/client/types'

export default function AssociateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [data, setData] = useState<{ associate: AssociateDto; days: SessionDto[] } | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void api<{ associate: AssociateDto; days: SessionDto[] }>(`/api/team/associates/${id}`).then((res) => {
      if (res.ok) {
        setData(res.data)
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
  if (!data) {
    return (
      <div className="flex h-48 items-center justify-center font-mono text-xs text-[#6c6a64]">
        <span className="h-2 w-2 animate-ping rounded-full bg-[#cc785c]" />
        Loading associate history...
      </div>
    )
  }

  return (
    <main className="space-y-6">
      <div className="flex items-center gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#cc785c] font-serif text-2xl font-bold text-white shadow-sm">
          {data.associate.name.charAt(0)}
        </span>
        <div>
          <h1 className="font-serif text-3xl text-[#141413]">{data.associate.name}</h1>
          <p className="font-mono text-xs text-[#6c6a64]">{data.associate.email}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e6dfd8] bg-[#efe9de]/40 shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#e6dfd8] bg-[#efe9de] text-xs uppercase tracking-wider text-[#6c6a64]">
              <th className="px-5 py-3.5">Date</th>
              <th className="px-5 py-3.5">Start Time</th>
              <th className="px-5 py-3.5">End Time</th>
              <th className="px-5 py-3.5">Meetings</th>
              <th className="px-5 py-3.5 text-right">Distance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e6dfd8]">
            {data.days.map((day) => (
              <tr key={day._id} className="transition hover:bg-[#efe9de]">
                <td className="px-5 py-4 font-serif text-base font-semibold text-[#141413]">{fmtDate(day.startedAt)}</td>
                <td className="px-5 py-4 font-mono text-xs text-[#6c6a64]">{fmtTime(day.startedAt)}</td>
                <td className="px-5 py-4 font-mono text-xs text-[#6c6a64]">
                  {day.endedAt ? fmtTime(day.endedAt) : 'Open Session'}
                  {day.autoClosed && (
                    <span className="ml-2 rounded-full bg-[#e8a55a]/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#a9583e]">
                      auto
                    </span>
                  )}
                </td>
                <td className="px-5 py-4 font-mono text-xs text-[#6c6a64]">
                  {day.segments.filter((s) => s.toActivityId).length} client visits
                </td>
                <td className="px-5 py-4 text-right font-serif text-xl font-bold text-[#141413]">
                  {fmtKm(day.totalDistanceKm)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  )
}
