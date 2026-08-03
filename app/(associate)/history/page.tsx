'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { api } from '@/lib/client/api'
import { fmtDate, fmtKm } from '@/lib/client/format'
import type { SessionDto } from '@/lib/client/types'

export default function HistoryPage() {
  const [sessions, setSessions] = useState<SessionDto[] | null>(null)

  useEffect(() => {
    void api<{ sessions: SessionDto[] }>('/api/days').then((res) => {
      if (res.ok) {
        setSessions(res.data.sessions)
      }
    })
  }, [])

  if (!sessions) {
    return (
      <div className="flex h-48 items-center justify-center font-mono text-xs text-[#6c6a64]">
        <span className="h-2 w-2 animate-ping rounded-full bg-[#cc785c]" />
        Loading session history...
      </div>
    )
  }

  return (
    <main className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-[#141413]">Workday History</h1>
        <p className="text-xs text-[#6c6a64]">Past sessions & fuel distance records</p>
      </div>

      {sessions.length === 0 && (
        <div className="rounded-xl border border-[#e6dfd8] bg-[#efe9de]/50 p-8 text-center text-sm text-[#6c6a64]">
          No past workday sessions recorded yet.
        </div>
      )}

      <div className="space-y-3">
        {sessions.map((session) => (
          <Link
            key={session._id}
            href={`/day/${session._id}`}
            className="group flex items-center justify-between rounded-xl border border-[#e6dfd8] bg-[#efe9de]/60 p-4 shadow-sm transition hover:border-[#cc785c] hover:bg-[#efe9de]"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-semibold text-[#141413] transition group-hover:text-[#cc785c]">
                  {fmtDate(session.startedAt)}
                </span>
                {session.status === 'open' && (
                  <span className="rounded-full bg-[#5db8a6]/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#5db8a6]">
                    in progress
                  </span>
                )}
                {session.autoClosed && (
                  <span className="rounded-full bg-[#e8a55a]/20 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#a9583e]">
                    auto-closed
                  </span>
                )}
              </div>
              <p className="text-xs text-[#6c6a64]">
                {session.segments.filter((s) => s.toActivityId).length} client meetings logged
              </p>
            </div>
            <div className="text-right">
              <span className="font-serif text-xl font-semibold text-[#141413]">{fmtKm(session.totalDistanceKm)}</span>
              <span className="block font-mono text-[10px] text-[#cc785c] group-hover:underline">View details →</span>
            </div>
          </Link>
        ))}
      </div>
    </main>
  )
}
