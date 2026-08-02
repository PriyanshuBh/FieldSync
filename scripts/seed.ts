import { loadEnvConfig } from '@next/env'

loadEnvConfig(process.cwd())

import { ObjectId } from 'mongodb'
import { getClient } from '@/lib/db/client'
import { activities, daySessions, leads, users } from '@/lib/db/collections'
import { ensureIndexes } from '@/lib/db/indexes'
import type { Activity, DaySession, GeoPoint, Lead, Segment, User } from '@/lib/db/types'
import { hashPassword } from '@/lib/auth/password'
import { haversineKm } from '@/lib/distance/haversine'
import { sumKm } from '@/lib/distance/resolver'

const IST_OFFSET_MINUTES = 330
const SEED_PASSWORD = process.env.SEED_PASSWORD ?? 'Password123!'

/** Builds a UTC Date for the given IST wall-clock time. */
function istDate(y: number, m: number, d: number, hh: number, mm: number): Date {
  return new Date(Date.UTC(y, m - 1, d, hh, mm) - IST_OFFSET_MINUTES * 60_000)
}

function point(lat: number, lng: number, at: Date, accuracy = 15): GeoPoint {
  return { lat, lng, accuracy, capturedAt: at }
}

const LEAD_DATA: Array<Pick<Lead, 'name' | 'contact' | 'location'>> = [
  { name: 'Sriram Traders', contact: '+91 90000 11111', location: { lat: 17.4622, lng: 78.3568 } }, // Kondapur
  { name: 'Deccan Textiles', contact: '+91 90000 22222', location: { lat: 17.4483, lng: 78.3915 } }, // Madhapur
  { name: 'Gachibowli Motors', contact: '+91 90000 33333', location: { lat: 17.4401, lng: 78.3489 } }, // Gachibowli
  { name: 'Banjara Foods', contact: '+91 90000 44444', location: { lat: 17.4156, lng: 78.4347 } }, // Banjara Hills
  { name: 'Begumpet Pharma', contact: '+91 90000 55555', location: { lat: 17.4444, lng: 78.4677 } }, // Begumpet
  { name: 'Kukatpally Hardware', contact: '+91 90000 66666', location: { lat: 17.4948, lng: 78.3996 } }, // Kukatpally
]

const ASSOCIATE_DATA = [
  { name: 'Asha Reddy', email: 'asha@fieldsync.test', home: { lat: 17.4924, lng: 78.3818 } }, // Miyapur
  { name: 'Ravi Kumar', email: 'ravi@fieldsync.test', home: { lat: 17.4065, lng: 78.4772 } }, // Somajiguda
  { name: 'Meena Joshi', email: 'meena@fieldsync.test', home: { lat: 17.3687, lng: 78.5247 } }, // Dilsukhnagar
]

/** Deterministic pseudo-random pick so seeding is reproducible. */
function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length]
}

interface DayPlan {
  associate: User
  day: number
  visitCount: number
  autoClosed: boolean
  poorAccuracy: boolean
}

function buildDay(plan: DayPlan, leadDocs: Lead[]): { session: DaySession; acts: Activity[] } {
  const { associate, day } = plan
  const home = ASSOCIATE_DATA.find((a) => a.email === associate.email)!.home
  const startAt = istDate(2026, 7, day, 9, 20 + (day % 25))
  const startLoc = point(home.lat, home.lng, startAt)
  const segments: Segment[] = []
  const acts: Activity[] = []
  let prev = startLoc
  let cursor = startAt

  for (let v = 0; v < plan.visitCount; v++) {
    const lead = pick(leadDocs, day + v + associate.name.length)
    cursor = new Date(cursor.getTime() + (55 + ((day * 7 + v * 13) % 40)) * 60_000)
    const accuracy = plan.poorAccuracy && v === 0 ? 250 : 10 + ((day + v) % 20)
    const loc = point(lead.location.lat, lead.location.lng, cursor, accuracy)
    const activity: Activity = {
      _id: new ObjectId(),
      daySessionId: new ObjectId(), // patched below
      userId: associate._id,
      leadId: lead._id,
      notes: `In-person meeting at ${lead.name}: discussed onboarding and pricing.`,
      location: loc,
      loggedAt: cursor,
      createdAt: cursor,
    }
    acts.push(activity)
    segments.push({
      from: prev,
      to: loc,
      toActivityId: activity._id,
      distanceKm: haversineKm(prev, loc),
      provider: 'haversine',
    })
    prev = loc
  }

  let session: DaySession
  if (plan.autoClosed) {
    const endedAt = acts.at(-1)?.loggedAt ?? startAt
    session = {
      _id: new ObjectId(),
      userId: associate._id,
      status: 'closed',
      autoClosed: true,
      startedAt: startAt,
      endedAt,
      tzOffsetMinutes: IST_OFFSET_MINUTES,
      startLocation: startLoc,
      endLocation: prev,
      segments,
      totalDistanceKm: sumKm(segments),
      createdAt: startAt,
      updatedAt: endedAt,
    }
  } else {
    const endAt = new Date(cursor.getTime() + 50 * 60_000)
    const endLoc = point(home.lat, home.lng, endAt)
    segments.push({ from: prev, to: endLoc, distanceKm: haversineKm(prev, endLoc), provider: 'haversine' })
    session = {
      _id: new ObjectId(),
      userId: associate._id,
      status: 'closed',
      autoClosed: false,
      startedAt: startAt,
      endedAt: endAt,
      tzOffsetMinutes: IST_OFFSET_MINUTES,
      startLocation: startLoc,
      endLocation: endLoc,
      segments,
      totalDistanceKm: sumKm(segments),
      createdAt: startAt,
      updatedAt: endAt,
    }
  }
  for (const act of acts) {
    act.daySessionId = session._id
  }
  return { session, acts }
}

async function seed(): Promise<void> {
  const now = new Date()
  await Promise.all([
    users().deleteMany({}),
    leads().deleteMany({}),
    daySessions().deleteMany({}),
    activities().deleteMany({}),
  ])
  await ensureIndexes()

  const passwordHash = await hashPassword(SEED_PASSWORD)
  const head: User = {
    _id: new ObjectId(),
    name: 'Priya Sharma',
    email: 'priya@fieldsync.test',
    passwordHash,
    role: 'branch_head',
    createdAt: now,
  }
  const associateDocs: User[] = ASSOCIATE_DATA.map((a) => ({
    _id: new ObjectId(),
    name: a.name,
    email: a.email,
    passwordHash,
    role: 'associate',
    branchHeadId: head._id,
    createdAt: now,
  }))
  await users().insertMany([head, ...associateDocs])

  const leadDocs: Lead[] = LEAD_DATA.map((l) => ({ _id: new ObjectId(), ...l, createdAt: now }))
  await leads().insertMany(leadDocs)

  // July 2026 weekdays: 1–3, 6–10, 13–17 → ~13 working days
  const workdays = [1, 2, 3, 6, 7, 8, 9, 10, 13, 14, 15, 16, 17]
  const sessionDocs: DaySession[] = []
  const activityDocs: Activity[] = []
  for (const [i, associate] of associateDocs.entries()) {
    for (const day of workdays) {
      if ((day + i) % 5 === 4) continue // realistic gaps: not everyone works every day
      const { session, acts } = buildDay(
        {
          associate,
          day,
          visitCount: 2 + ((day + i) % 3),
          autoClosed: i === 0 && day === 9, // Asha forgot to end 9 July
          poorAccuracy: i === 1 && day === 7, // Ravi had a bad GPS fix 7 July
        },
        leadDocs,
      )
      sessionDocs.push(session)
      activityDocs.push(...acts)
    }
  }
  await daySessions().insertMany(sessionDocs)
  await activities().insertMany(activityDocs)

  // eslint-disable-next-line no-console -- CLI output, not app logging
  console.log(
    [
      'Seed complete.',
      `  users: ${1 + associateDocs.length}, leads: ${leadDocs.length}, daySessions: ${sessionDocs.length}, activities: ${activityDocs.length}`,
      '  Credentials (all share one password):',
      `    branch head:  priya@fieldsync.test / ${SEED_PASSWORD}`,
      `    associates:   asha@fieldsync.test, ravi@fieldsync.test, meena@fieldsync.test / ${SEED_PASSWORD}`,
      '  Historical segments use haversine (flagged); live-logged activity uses OSRM.',
    ].join('\n'),
  )
  await getClient().close()
}

seed().catch((err) => {
  // eslint-disable-next-line no-console -- CLI output
  console.error('Seed failed:', err instanceof Error ? err.message : err)
  process.exit(1)
})
