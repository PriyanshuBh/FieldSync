import { ObjectId } from 'mongodb'
import { describe, expect, it } from 'vitest'
import type { Activity, DaySession } from '@/lib/db/types'
import { buildTimeline } from '@/lib/services/timeline'

function makeSession(overrides: Partial<DaySession> = {}): DaySession {
  const at = (iso: string) => new Date(iso)
  return {
    _id: new ObjectId(),
    userId: new ObjectId(),
    status: 'closed',
    autoClosed: false,
    startedAt: at('2026-07-01T04:00:00Z'),
    endedAt: at('2026-07-01T12:00:00Z'),
    tzOffsetMinutes: 330,
    startLocation: { lat: 17.49, lng: 78.38, capturedAt: at('2026-07-01T04:00:00Z') },
    endLocation: { lat: 17.49, lng: 78.38, capturedAt: at('2026-07-01T12:00:00Z') },
    segments: [],
    totalDistanceKm: 0,
    createdAt: at('2026-07-01T04:00:00Z'),
    updatedAt: at('2026-07-01T12:00:00Z'),
    ...overrides,
  }
}

function makeActivity(session: DaySession, loggedAtIso: string, leadId: ObjectId): Activity {
  return {
    _id: new ObjectId(),
    daySessionId: session._id,
    userId: session.userId,
    leadId,
    notes: 'notes',
    location: { lat: 17.44, lng: 78.39, capturedAt: new Date(loggedAtIso) },
    loggedAt: new Date(loggedAtIso),
    createdAt: new Date(loggedAtIso),
  }
}

describe('buildTimeline', () => {
  it('orders start, activities, end by timestamp — not insertion order', () => {
    const session = makeSession()
    const lead = new ObjectId()
    // Inserted out of chronological order deliberately
    const late = makeActivity(session, '2026-07-01T09:00:00Z', lead)
    const early = makeActivity(session, '2026-07-01T05:00:00Z', lead)
    const timeline = buildTimeline(session, [late, early], new Map([[lead.toHexString(), 'Sriram Traders']]))
    expect(timeline.map((e) => e.type)).toEqual(['start', 'activity', 'activity', 'end'])
    expect(timeline[1].at.toISOString()).toBe('2026-07-01T05:00:00.000Z')
    expect(timeline[1].leadName).toBe('Sriram Traders')
  })
  it('omits the end entry for an open day', () => {
    const session = makeSession({ status: 'open', endedAt: null, endLocation: null })
    const timeline = buildTimeline(session, [], new Map())
    expect(timeline.map((e) => e.type)).toEqual(['start'])
  })
})
