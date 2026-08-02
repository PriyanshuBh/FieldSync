import { ObjectId } from 'mongodb'
import { activities, daySessions, leads } from '@/lib/db/collections'
import type { Activity, DaySession, GeoPoint } from '@/lib/db/types'

export interface TimelineEntry {
  type: 'start' | 'activity' | 'end'
  at: Date
  point: GeoPoint
  activityId?: string
  leadName?: string
  notes?: string
}

/** Ordered day timeline: start, activities, end — sorted by timestamp, never insertion order. */
export function buildTimeline(
  session: DaySession,
  sessionActivities: Activity[],
  leadNamesById: Map<string, string>,
): TimelineEntry[] {
  const entries: TimelineEntry[] = [
    { type: 'start', at: session.startedAt, point: session.startLocation },
    ...sessionActivities.map(
      (a): TimelineEntry => ({
        type: 'activity',
        at: a.loggedAt,
        point: a.location,
        activityId: a._id.toHexString(),
        leadName: leadNamesById.get(a.leadId.toHexString()),
        notes: a.notes,
      }),
    ),
  ]
  if (session.endedAt && session.endLocation) {
    entries.push({ type: 'end', at: session.endedAt, point: session.endLocation })
  }
  return entries.sort((a, b) => a.at.getTime() - b.at.getTime())
}

export type DayDetailResult =
  | { ok: true; session: DaySession; timeline: TimelineEntry[] }
  | { ok: false; error: 'NOT_FOUND' | 'FORBIDDEN' }

/** Loads a session with its assembled timeline, enforcing ownership. */
export async function getDayDetail(sessionId: string, ownerId: string): Promise<DayDetailResult> {
  if (!ObjectId.isValid(sessionId)) {
    return { ok: false, error: 'NOT_FOUND' }
  }
  const session = await daySessions().findOne({ _id: new ObjectId(sessionId) })
  if (!session) {
    return { ok: false, error: 'NOT_FOUND' }
  }
  if (!session.userId.equals(new ObjectId(ownerId))) {
    return { ok: false, error: 'FORBIDDEN' }
  }
  const timeline = await assembleTimeline(session)
  return { ok: true, session, timeline }
}

/** Fetches a session's activities + lead names and builds the timeline. */
export async function assembleTimeline(session: DaySession): Promise<TimelineEntry[]> {
  const acts = await activities().find({ daySessionId: session._id }).toArray()
  const leadIds = [...new Set(acts.map((a) => a.leadId.toHexString()))].map((id) => new ObjectId(id))
  const leadDocs = leadIds.length ? await leads().find({ _id: { $in: leadIds } }).toArray() : []
  const names = new Map(leadDocs.map((l) => [l._id.toHexString(), l.name]))
  return buildTimeline(session, acts, names)
}
