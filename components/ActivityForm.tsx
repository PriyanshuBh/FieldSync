'use client'

import { useState } from 'react'
import { api } from '@/lib/client/api'
import type { LeadDto, PointDto } from '@/lib/client/types'
import { useGeolocation } from '@/lib/client/useGeolocation'
import { POOR_ACCURACY_M } from './AccuracyBadge'

export function ActivityForm({
  leads,
  onDone,
  onCancel,
}: {
  leads: LeadDto[]
  onDone: () => void
  onCancel: () => void
}) {
  const [leadId, setLeadId] = useState(leads[0]?._id ?? '')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [pendingPoint, setPendingPoint] = useState<PointDto | null>(null)
  const { state: geo, capture } = useGeolocation()

  async function logActivity(forcedPoint?: PointDto) {
    setBusy(true)
    setError(null)
    let point = forcedPoint ?? null
    if (!point) {
      setPendingPoint(null)
      const captured = await capture()
      if (captured.status !== 'ready') {
        setError(captured.status === 'error' ? captured.message : 'Could not capture location.')
        setBusy(false)
        return
      }
      if ((captured.point.accuracy ?? 0) > POOR_ACCURACY_M) {
        setPendingPoint(captured.point)
        setBusy(false)
        return
      }
      point = captured.point
    }
    const res = await api('/api/activities', {
      method: 'POST',
      body: JSON.stringify({ leadId, notes, location: point }),
    })
    if (!res.ok) {
      setError(res.message)
      setBusy(false)
      return
    }
    onDone()
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void logActivity()
      }}
      className="space-y-4 rounded-xl border border-[#e6dfd8] bg-[#efe9de] p-5 md:p-6 shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-[#e6dfd8] pb-3">
        <h2 className="font-serif text-xl text-[#141413]">Log In-Person Meeting</h2>
        <span className="rounded-full bg-[#cc785c]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#cc785c]">
          GPS Auto-Capture
        </span>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#6c6a64]">Select Client Lead</label>
        <select
          value={leadId}
          onChange={(e) => setLeadId(e.target.value)}
          required
          className="w-full rounded-lg border border-[#e6dfd8] bg-[#faf9f5] px-3.5 py-2.5 text-sm text-[#141413] outline-none transition focus:border-[#cc785c] focus:ring-2 focus:ring-[#cc785c]/20"
        >
          {leads.map((lead) => (
            <option key={lead._id} value={lead._id}>
              {lead.name} — {lead.contact}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#6c6a64]">Meeting Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          required
          maxLength={2000}
          placeholder="Discussed pricing, product demo notes, next steps..."
          rows={3}
          className="w-full rounded-lg border border-[#e6dfd8] bg-[#faf9f5] px-3.5 py-2.5 text-sm text-[#141413] outline-none transition focus:border-[#cc785c] focus:ring-2 focus:ring-[#cc785c]/20"
        />
      </div>

      {geo.status === 'locating' && (
        <div className="flex items-center gap-2 text-xs font-mono text-[#6c6a64]">
          <span className="h-2 w-2 animate-ping rounded-full bg-[#cc785c]" />
          Acquiring high-accuracy GPS fix...
        </div>
      )}

      {pendingPoint && (
        <div className="rounded-lg border border-[#e8a55a]/40 bg-[#e8a55a]/10 p-3.5 text-xs text-[#141413]">
          <p className="font-semibold text-[#a9583e]">Location accuracy is low (±{pendingPoint.accuracy}m)</p>
          <p className="mt-1 text-[#3d3d3a]">
            Fuel reimbursement calculations depend on GPS precision. Would you like to retry for a better fix or submit anyway?
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => void logActivity()}
              className="rounded-md bg-[#cc785c] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#a9583e]"
            >
              Retry GPS Fix
            </button>
            <button
              type="button"
              onClick={() => void logActivity(pendingPoint)}
              className="rounded-md border border-[#e6dfd8] bg-[#faf9f5] px-3 py-1.5 text-xs font-semibold text-[#141413]"
            >
              Submit Anyway
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-[#c64545]/20 bg-[#c64545]/10 p-3 text-xs text-[#c64545]">
          {error}
        </div>
      )}

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          disabled={busy}
          className="flex-1 rounded-lg bg-[#cc785c] py-2.5 text-sm font-semibold text-white transition hover:bg-[#a9583e] active:scale-[0.99] disabled:opacity-50"
        >
          {busy ? 'Saving Meeting...' : 'Save & Append Segment'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-[#e6dfd8] bg-[#faf9f5] px-4 py-2.5 text-sm font-semibold text-[#141413] transition hover:bg-[#efe9de]"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
