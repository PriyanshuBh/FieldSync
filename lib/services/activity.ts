import { ObjectId } from 'mongodb'
import { activities, daySessions, leads } from '@/lib/db/collections'
import type { Activity, DaySession, GeoPoint } from '@/lib/db/types'
import { resolveDistance } from '@/lib/distance/resolver'
import { findOpenDay, lastPoint, toSegment } from './day'

export type AddActivityResult =
  | { ok: true; activity: Activity; session: DaySession }
  | { ok: false; error: 'NO_OPEN_DAY' | 'LEAD_NOT_FOUND' }

/**
 * Logs an in-person meeting against the open day and appends the road segment
 * from the day's previous point. If the day is closed concurrently, the
 * activity insert is rolled back so nothing attaches to a closed day.
 */
export async function addActivity(
  userId: string,
  input: { leadId: string; notes: string; location: GeoPoint },
): Promise<AddActivityResult> {
  const session = await findOpenDay(userId)
  if (!session) {
    return { ok: false, error: 'NO_OPEN_DAY' }
  }
  const lead = await leads().findOne({ _id: new ObjectId(input.leadId) })
  if (!lead) {
    return { ok: false, error: 'LEAD_NOT_FOUND' }
  }
  const now = new Date()
  const activity: Activity = {
    _id: new ObjectId(),
    daySessionId: session._id,
    userId: session.userId,
    leadId: lead._id,
    notes: input.notes,
    location: input.location,
    loggedAt: now,
    createdAt: now,
  }
  await activities().insertOne(activity)

  const from = lastPoint(session)
  const resolved = await resolveDistance(from, input.location)
  const updated = await daySessions().findOneAndUpdate(
    { _id: session._id, status: 'open' },
    {
      $push: { segments: toSegment(from, input.location, resolved, activity._id) },
      $inc: { totalDistanceKm: resolved.km },
      $set: { updatedAt: now },
    },
    { returnDocument: 'after' },
  )
  if (!updated) {
    await activities().deleteOne({ _id: activity._id }) // day closed mid-flight
    return { ok: false, error: 'NO_OPEN_DAY' }
  }
  return { ok: true, activity, session: updated }
}
