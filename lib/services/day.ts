import { MongoServerError, ObjectId } from 'mongodb'
import { activities, daySessions } from '@/lib/db/collections'
import type { DaySession, GeoPoint, Segment } from '@/lib/db/types'
import { resolveDistance, type ResolvedDistance } from '@/lib/distance/resolver'

export type StartDayResult = { ok: true; session: DaySession } | { ok: false; error: 'OPEN_DAY_EXISTS' }
export type CloseDayResult = { ok: true; session: DaySession } | { ok: false; error: 'NO_OPEN_DAY' }

/** Last known point of a session: end of the last segment, else the start location. */
export function lastPoint(session: DaySession): GeoPoint {
  return session.segments.at(-1)?.to ?? session.startLocation
}

/** Builds a Segment from a resolver result, keeping geometry only when present. */
export function toSegment(from: GeoPoint, to: GeoPoint, resolved: ResolvedDistance, toActivityId?: ObjectId): Segment {
  return {
    from,
    to,
    ...(toActivityId ? { toActivityId } : {}),
    distanceKm: resolved.km,
    provider: resolved.provider,
    ...(resolved.geometry ? { geometry: resolved.geometry } : {}),
  }
}

export function findOpenDay(userId: string): Promise<DaySession | null> {
  return daySessions().findOne({ userId: new ObjectId(userId), status: 'open' })
}

/** Opens a day. The partial unique index makes double-start impossible even under a race. */
export async function startDay(userId: string, location: GeoPoint, tzOffsetMinutes: number): Promise<StartDayResult> {
  if (await findOpenDay(userId)) {
    return { ok: false, error: 'OPEN_DAY_EXISTS' }
  }
  const now = new Date()
  const session: DaySession = {
    _id: new ObjectId(),
    userId: new ObjectId(userId),
    status: 'open',
    autoClosed: false,
    startedAt: now,
    endedAt: null,
    tzOffsetMinutes,
    startLocation: location,
    endLocation: null,
    segments: [],
    totalDistanceKm: 0,
    createdAt: now,
    updatedAt: now,
  }
  try {
    await daySessions().insertOne(session)
  } catch (err) {
    if (err instanceof MongoServerError && err.code === 11000) {
      return { ok: false, error: 'OPEN_DAY_EXISTS' }
    }
    throw err
  }
  return { ok: true, session }
}

/** Closes the open day at the given location, computing the final road segment. */
export async function endDay(userId: string, location: GeoPoint): Promise<CloseDayResult> {
  const session = await findOpenDay(userId)
  if (!session) {
    return { ok: false, error: 'NO_OPEN_DAY' }
  }
  const from = lastPoint(session)
  const resolved = await resolveDistance(from, location)
  const now = new Date()
  const updated = await daySessions().findOneAndUpdate(
    { _id: session._id, status: 'open' },
    {
      $set: { status: 'closed', endedAt: now, endLocation: location, updatedAt: now },
      $push: { segments: toSegment(from, location, resolved) },
      $inc: { totalDistanceKm: resolved.km },
    },
    { returnDocument: 'after' },
  )
  if (!updated) {
    return { ok: false, error: 'NO_OPEN_DAY' } // raced with another close
  }
  return { ok: true, session: updated }
}

/**
 * Lazily closes a forgotten day at its last recorded point. No new segment is
 * added (no travel is known after that point); endedAt = last activity's
 * loggedAt, else startedAt.
 */
export async function autoCloseDay(userId: string): Promise<CloseDayResult> {
  const session = await findOpenDay(userId)
  if (!session) {
    return { ok: false, error: 'NO_OPEN_DAY' }
  }
  const lastActivity = await activities()
    .find({ daySessionId: session._id })
    .sort({ loggedAt: -1 })
    .limit(1)
    .next()
  const endedAt = lastActivity?.loggedAt ?? session.startedAt
  const now = new Date()
  const updated = await daySessions().findOneAndUpdate(
    { _id: session._id, status: 'open' },
    { $set: { status: 'closed', autoClosed: true, endedAt, endLocation: lastPoint(session), updatedAt: now } },
    { returnDocument: 'after' },
  )
  if (!updated) {
    return { ok: false, error: 'NO_OPEN_DAY' }
  }
  return { ok: true, session: updated }
}
