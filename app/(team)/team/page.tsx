'use client'

import { useCallback, useEffect, useState } from 'react'
import { api } from '@/lib/client/api'
import { fmtDate, fmtTime } from '@/lib/client/format'
import type { AssociateDto, TeamActivityDto } from '@/lib/client/types'

export default function TeamFeedPage() {
  const [rows, setRows] = useState<TeamActivityDto[] | null>(null)
  const [associates, setAssociates] = useState<AssociateDto[]>([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [associateId, setAssociateId] = useState('')

  const load = useCallback(async () => {
    const params = new URLSearchParams()
    if (from) params.set('from', from)
    if (to) params.set('to', to)
    if (associateId) params.set('associateId', associateId)
    const res = await api<{ activities: TeamActivityDto[] }>(`/api/team/activities?${params}`)
    if (res.ok) {
      setRows(res.data.activities)
    }
  }, [from, to, associateId])

  useEffect(() => {
    void api<{ associates: AssociateDto[] }>('/api/team/associates').then((res) => {
      if (res.ok) {
        setAssociates(res.data.associates)
      }
    })
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  return (
    <main className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#141413]">Team Activity Feed</h1>
        <p className="text-xs text-[#6c6a64]">Live meeting logs from all reporting sales associates</p>
      </div>

      {/* Filter Controls Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#e6dfd8] bg-[#efe9de]/60 p-4 shadow-sm">
        <div className="space-y-1">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-[#6c6a64]">From Date</label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="block rounded-lg border border-[#e6dfd8] bg-[#faf9f5] px-3 py-1.5 text-xs text-[#141413] outline-none transition focus:border-[#cc785c]"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-[#6c6a64]">To Date</label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="block rounded-lg border border-[#e6dfd8] bg-[#faf9f5] px-3 py-1.5 text-xs text-[#141413] outline-none transition focus:border-[#cc785c]"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-[#6c6a64]">Filter Associate</label>
          <select
            value={associateId}
            onChange={(e) => setAssociateId(e.target.value)}
            className="block rounded-lg border border-[#e6dfd8] bg-[#faf9f5] px-3 py-1.5 text-xs text-[#141413] outline-none transition focus:border-[#cc785c]"
          >
            <option value="">All Branch Associates</option>
            {associates.map((a) => (
              <option key={a._id} value={a._id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!rows && (
        <div className="flex h-48 items-center justify-center font-mono text-xs text-[#6c6a64]">
          <span className="h-2 w-2 animate-ping rounded-full bg-[#cc785c]" />
          Loading activity stream...
        </div>
      )}

      {rows?.length === 0 && (
        <div className="rounded-xl border border-[#e6dfd8] bg-[#efe9de]/50 p-8 text-center text-sm text-[#6c6a64]">
          No team activities match the selected date or associate filter.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {rows?.map((row) => (
          <div
            key={row.id}
            className="space-y-3 rounded-xl border border-[#e6dfd8] bg-[#efe9de]/50 p-5 shadow-sm transition hover:border-[#cc785c]"
          >
            <div className="flex items-center justify-between border-b border-[#e6dfd8] pb-2">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#cc785c]/20 font-mono text-xs font-bold text-[#cc785c]">
                  {row.associateName.charAt(0)}
                </span>
                <span className="font-serif text-base font-semibold text-[#141413]">{row.associateName}</span>
              </div>
              <span className="font-mono text-[11px] text-[#6c6a64]">
                {fmtDate(row.loggedAt)} · {fmtTime(row.loggedAt)}
              </span>
            </div>

            <div>
              <span className="text-xs text-[#6c6a64]">Met with Lead: </span>
              <span className="font-serif text-base font-medium text-[#141413]">{row.leadName}</span>
            </div>

            <p className="rounded-lg bg-[#faf9f5] p-3 text-xs text-[#3d3d3a] border border-[#e6dfd8]">
              {row.notes}
            </p>
          </div>
        ))}
      </div>
    </main>
  )
}
