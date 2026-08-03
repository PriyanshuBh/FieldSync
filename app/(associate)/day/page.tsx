'use client'

import { useCallback, useEffect, useState } from 'react'
import { POOR_ACCURACY_M } from '@/components/AccuracyBadge'
import { ActivityForm } from '@/components/ActivityForm'
import { Timeline } from '@/components/Timeline'
import { api } from '@/lib/client/api'
import { fmtDate, fmtKm } from '@/lib/client/format'
import type { DayDetailDto, LeadDto, PointDto } from '@/lib/client/types'
import { useGeolocation } from '@/lib/client/useGeolocation'

const STALE_AFTER_MS = 16 * 60 * 60 * 1000

interface PendingAction {
  path: string
  extra: Record<string, unknown>
  point: PointDto
}

export default function DayPage() {
  const [day, setDay] = useState<DayDetailDto | null>(null)
  const [leads, setLeads] = useState<LeadDto[]>([])
  const [loading, setLoading] = useState(true)
  const [banner, setBanner] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [pending, setPending] = useState<PendingAction | null>(null)
  const { state: geo, capture } = useGeolocation()

  const refresh = useCallback(async () => {
    const [dayRes, leadsRes] = await Promise.all([
      api<DayDetailDto | null>('/api/day/current'),
      api<{ leads: LeadDto[] }>('/api/leads'),
    ])
    if (dayRes.ok) {
      setDay(dayRes.data)
    }
    if (leadsRes.ok) {
      setLeads(leadsRes.data.leads)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const session = day?.session ?? null
  const isStale =
    session !== null && Date.now() - new Date(session.startedAt).getTime() > STALE_AFTER_MS

  async function withLocation(path: string, extra: Record<string, unknown> = {}, forcedPoint?: PointDto) {
    setBusy(true)
    setBanner(null)
    setPending(null)
    let point = forcedPoint ?? null
    if (!point) {
      const captured = await capture()
      if (captured.status !== 'ready') {
        if (captured.status === 'error') {
          setBanner(captured.message)
        }
        setBusy(false)
        return
      }
      if ((captured.point.accuracy ?? 0) > POOR_ACCURACY_M) {
        setPending({ path, extra, point: captured.point })
        setBusy(false)
        return
      }
      point = captured.point
    }
    const res = await api(path, { method: 'POST', body: JSON.stringify({ location: point, ...extra }) })
    if (!res.ok) {
      setBanner(res.message)
    }
    await refresh()
    setBusy(false)
  }

  async function closePrevious() {
    setBusy(true)
    setBanner(null)
    const res = await api('/api/day/auto-close', { method: 'POST' })
    if (!res.ok) {
      setBanner(res.message)
    }
    await refresh()
    setBusy(false)
  }

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center font-mono text-xs text-[#6c6a64]">
        <span className="h-2 w-2 animate-ping rounded-full bg-[#cc785c]" />
        Loading current session...
      </div>
    )
  }

  return (
    <main className="space-y-6">
      {/* Title & Banner */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-[#141413]">Today&apos;s Workday</h1>
          <p className="text-xs text-[#6c6a64]">Real-time location & distance log</p>
        </div>
        {session && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5db8a6]/30 bg-[#5db8a6]/15 px-3 py-1 font-mono text-xs font-semibold text-[#5db8a6]">
            <span className="h-2 w-2 rounded-full bg-[#5db8a6] animate-pulse" />
            Session Active
          </span>
        )}
      </div>

      {banner && (
        <div className="rounded-xl border border-[#c64545]/20 bg-[#c64545]/10 p-4 text-xs font-medium text-[#c64545]">
          {banner}
        </div>
      )}

      {geo.status === 'locating' && (
        <div className="flex items-center gap-2 rounded-lg bg-[#efe9de] p-3 font-mono text-xs text-[#6c6a64]">
          <span className="h-2 w-2 animate-ping rounded-full bg-[#cc785c]" />
          Acquiring device geo-location...
        </div>
      )}

      {pending && (
        <div className="rounded-xl border border-[#e8a55a]/40 bg-[#e8a55a]/10 p-4 text-xs text-[#141413]">
          <p className="font-semibold text-[#a9583e]">Location accuracy is low (±{pending.point.accuracy}m)</p>
          <p className="mt-1 text-[#3d3d3a]">
            Fuel reimbursement calculations depend on GPS accuracy. Retry for a better fix or proceed anyway?
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => withLocation(pending.path, pending.extra)}
              className="rounded-md bg-[#cc785c] px-3 py-1.5 font-semibold text-white transition hover:bg-[#a9583e]"
            >
              Retry GPS Fix
            </button>
            <button
              type="button"
              onClick={() => withLocation(pending.path, pending.extra, pending.point)}
              className="rounded-md border border-[#e6dfd8] bg-[#faf9f5] px-3 py-1.5 font-semibold text-[#141413]"
            >
              Use Anyway
            </button>
          </div>
        </div>
      )}

      {/* Hero Action Band */}
      {session === null && (
        <div className="rounded-xl border border-[#e6dfd8] bg-[#efe9de]/60 p-6 md:p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#cc785c]/10 text-2xl">
            📍
          </div>
          <h2 className="font-serif text-2xl text-[#141413]">Start Your Working Day</h2>
          <p className="mx-auto mt-1 max-w-xs text-xs text-[#6c6a64]">
            Captures your starting geo-location automatically to begin logging field meetings and road distance.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => withLocation('/api/day/start', { tzOffsetMinutes: -new Date().getTimezoneOffset() })}
            className="mt-5 w-full max-w-xs rounded-xl bg-[#cc785c] py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-[#a9583e] active:scale-[0.99] disabled:opacity-50"
          >
            Start Day Session
          </button>
        </div>
      )}

      {/* Stale Session Callout */}
      {session !== null && isStale && (
        <div className="rounded-xl border border-[#e8a55a]/40 bg-[#e8a55a]/10 p-5 text-sm text-[#141413]">
          <h3 className="font-serif text-lg font-semibold text-[#a9583e]">Unended Session Detected</h3>
          <p className="mt-1 text-xs text-[#3d3d3a]">
            You have an open day session from {fmtDate(session.startedAt)}. Close it to calculate final distance before starting a new workday.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={closePrevious}
            className="mt-3 rounded-lg bg-[#a9583e] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#8e452e] disabled:opacity-50"
          >
            Auto-Close Previous Day
          </button>
        </div>
      )}

      {/* Session Active Dashboard Controls */}
      {session !== null && !isStale && (
        <div className="space-y-4">
          {/* Stats Card */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#e6dfd8] bg-[#efe9de] p-5 shadow-sm">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6c6a64]">Day Distance</span>
              <div className="font-serif text-3xl text-[#141413]">{fmtKm(session.totalDistanceKm)}</div>
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6c6a64]">Started At</span>
              <div className="font-mono text-sm font-semibold text-[#3d3d3a]">
                {new Date(session.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
          </div>

          {showForm ? (
            <ActivityForm
              leads={leads}
              onDone={() => {
                setShowForm(false)
                void refresh()
              }}
              onCancel={() => setShowForm(false)}
            />
          ) : (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="flex-1 rounded-xl border-2 border-[#cc785c] bg-[#faf9f5] py-3 text-sm font-semibold text-[#cc785c] transition hover:bg-[#cc785c] hover:text-white"
              >
                + Log Client Meeting
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => withLocation('/api/day/end')}
                className="flex-1 rounded-xl bg-[#141413] py-3 text-sm font-semibold text-white transition hover:bg-[#252523] active:scale-[0.99] disabled:opacity-50"
              >
                End Day Session
              </button>
            </div>
          )}
        </div>
      )}

      {/* Timeline Section */}
      {day && (
        <div className="space-y-4 pt-4 border-t border-[#e6dfd8]">
          <h2 className="font-serif text-2xl text-[#141413]">Day Timeline & Stops</h2>
          <Timeline entries={day.timeline} segments={day.session.segments} />
        </div>
      )}
    </main>
  )
}
