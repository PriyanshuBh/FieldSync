'use client'

import { useCallback, useEffect, useState } from 'react'
import { api } from '@/lib/client/api'
import { fmtKm } from '@/lib/client/format'
import type { DailyDistanceDto } from '@/lib/client/types'

function todayISO(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export default function DistancesPage() {
  const [date, setDate] = useState(todayISO())
  const [rows, setRows] = useState<DailyDistanceDto[] | null>(null)

  const load = useCallback(async () => {
    const res = await api<{ distances: DailyDistanceDto[] }>(`/api/team/distances?date=${date}`)
    if (res.ok) {
      setRows(res.data.distances)
    }
  }, [date])

  useEffect(() => {
    void load()
  }, [load])

  return (
    <main className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#141413]">Daily Associate Distances</h1>
          <p className="text-xs text-[#6c6a64]">Road distance logged per field associate for the selected date</p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#6c6a64]">Select Date:</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg border border-[#e6dfd8] bg-[#faf9f5] px-3 py-1.5 font-mono text-xs text-[#141413] outline-none focus:border-[#cc785c]"
          />
        </div>
      </div>

      {!rows && (
        <div className="flex h-48 items-center justify-center font-mono text-xs text-[#6c6a64]">
          <span className="h-2 w-2 animate-ping rounded-full bg-[#cc785c]" />
          Loading daily distance summaries...
        </div>
      )}

      {rows && (
        <div className="overflow-hidden rounded-xl border border-[#e6dfd8] bg-[#efe9de]/40 shadow-sm">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#e6dfd8] bg-[#efe9de] text-xs uppercase tracking-wider text-[#6c6a64]">
                <th className="px-5 py-3.5">Associate Name</th>
                <th className="px-5 py-3.5">Sessions</th>
                <th className="px-5 py-3.5 text-right">Road Distance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e6dfd8]">
              {rows.map((row) => (
                <tr key={row.associateId} className="transition hover:bg-[#efe9de]">
                  <td className="px-5 py-4 font-serif text-base font-semibold text-[#141413]">
                    {row.name}
                    {row.anyAutoClosed && (
                      <span className="ml-2 rounded-full bg-[#e8a55a]/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#a9583e]">
                        auto-closed
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 font-mono text-xs text-[#6c6a64]">{row.sessionCount} session(s)</td>
                  <td className="px-5 py-4 text-right font-serif text-xl font-bold text-[#141413]">
                    {fmtKm(row.totalKm)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
