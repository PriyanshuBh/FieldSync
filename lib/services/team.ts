import { ObjectId, type Filter } from 'mongodb'
import { activities, daySessions, leads, users } from '@/lib/db/collections'
import type { Activity, DaySession, GeoPoint, User } from '@/lib/db/types'
import type { ExportRow } from '@/lib/export/csv'
import { dayRangeIST, monthRangeIST } from '@/lib/export/month'

/** Escapes regex metacharacters so user search input is treated literally. */
export function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

interface AssociateSummary {
  _id: ObjectId
  name: string
  email: string
}

/** Associates reporting to this head, optionally filtered by case-insensitive name search. */
export async function listAssociates(headId: string, search?: string): Promise<AssociateSummary[]> {
  const filter: Filter<User> = { role: 'associate', branchHeadId: new ObjectId(headId) }
  if (search) {
    filter.name = { $regex: escapeRegex(search), $options: 'i' }
  }
  return users()
    .find(filter)
    .project<AssociateSummary>({ name: 1, email: 1 })
    .sort({ name: 1 })
    .toArray()
}

export interface TeamActivityItem {
  id: string
  associateId: string
  associateName: string
  leadName: string
  notes: string
  loggedAt: Date
  location: GeoPoint
}

export type TeamActivitiesResult =
  | { ok: true; activities: TeamActivityItem[] }
  | { ok: false; error: 'ASSOCIATE_NOT_IN_BRANCH' }

/** Team activity feed, newest first, branch-scoped; optional IST date range and associate filter. */
export async function listTeamActivities(
  headId: string,
  filters: { from?: string; to?: string; associateId?: string },
): Promise<TeamActivitiesResult> {
  const team = await listAssociates(headId)
  let scope = team
  if (filters.associateId) {
    scope = team.filter((a) => a._id.toHexString() === filters.associateId)
    if (scope.length === 0) {
      return { ok: false, error: 'ASSOCIATE_NOT_IN_BRANCH' }
    }
  }
  const query: Filter<Activity> = { userId: { $in: scope.map((a) => a._id) } }
  if (filters.from || filters.to) {
    const range: { $gte?: Date; $lt?: Date } = {}
    if (filters.from) {
      range.$gte = dayRangeIST(filters.from).start
    }
    if (filters.to) {
      range.$lt = dayRangeIST(filters.to).end
    }
    query.loggedAt = range
  }
  const acts = await activities().find(query).sort({ loggedAt: -1 }).limit(200).toArray()

  const leadIds = [...new Set(acts.map((a) => a.leadId.toHexString()))].map((id) => new ObjectId(id))
  const leadDocs = leadIds.length ? await leads().find({ _id: { $in: leadIds } }).toArray() : []
  const leadNames = new Map(leadDocs.map((l) => [l._id.toHexString(), l.name]))
  const associateNames = new Map(team.map((a) => [a._id.toHexString(), a.name]))

  return {
    ok: true,
    activities: acts.map((a) => ({
      id: a._id.toHexString(),
      associateId: a.userId.toHexString(),
      associateName: associateNames.get(a.userId.toHexString()) ?? 'Unknown',
      leadName: leadNames.get(a.leadId.toHexString()) ?? 'Unknown lead',
      notes: a.notes,
      loggedAt: a.loggedAt,
      location: a.location,
    })),
  }
}

export interface DailyDistanceRow {
  associateId: string
  name: string
  sessionCount: number
  totalKm: number
  anyAutoClosed: boolean
}

/** Per-associate distance totals for one IST calendar day (zero rows included). Reports sessions, since split days are legal. */
export async function dailyDistances(headId: string, date: string): Promise<DailyDistanceRow[]> {
  const team = await listAssociates(headId)
  const { start, end } = dayRangeIST(date)
  const grouped = await daySessions()
    .aggregate<{ _id: ObjectId; totalKm: number; sessionCount: number; anyAutoClosed: boolean }>([
      { $match: { userId: { $in: team.map((a) => a._id) }, startedAt: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: '$userId',
          totalKm: { $sum: '$totalDistanceKm' },
          sessionCount: { $sum: 1 },
          anyAutoClosed: { $max: '$autoClosed' },
        },
      },
    ])
    .toArray()
  const byId = new Map(grouped.map((g) => [g._id.toHexString(), g]))
  return team.map((a) => {
    const g = byId.get(a._id.toHexString())
    return {
      associateId: a._id.toHexString(),
      name: a.name,
      sessionCount: g?.sessionCount ?? 0,
      totalKm: g?.totalKm ?? 0,
      anyAutoClosed: g?.anyAutoClosed ?? false,
    }
  })
}

export type AssociateDetailResult =
  | { ok: true; associate: AssociateSummary; days: DaySession[] }
  | { ok: false; error: 'ASSOCIATE_NOT_IN_BRANCH' }

/** One associate's day history (newest first), only if they report to this head. */
export async function associateDetail(headId: string, associateId: string): Promise<AssociateDetailResult> {
  if (!ObjectId.isValid(associateId)) {
    return { ok: false, error: 'ASSOCIATE_NOT_IN_BRANCH' }
  }
  const associate = await users().findOne(
    { _id: new ObjectId(associateId), role: 'associate', branchHeadId: new ObjectId(headId) },
    { projection: { name: 1, email: 1 } },
  )
  if (!associate) {
    return { ok: false, error: 'ASSOCIATE_NOT_IN_BRANCH' }
  }
  const days = await daySessions().find({ userId: associate._id }).sort({ startedAt: -1 }).limit(100).toArray()
  return { ok: true, associate: { _id: associate._id, name: associate.name, email: associate.email }, days }
}

/**
 * Monthly reimbursement rows for every associate in the branch (zero rows
 * included). daysWorked counts DISTINCT IST calendar days — closing and
 * reopening within one day must not inflate attendance.
 */
export async function monthlyExportRows(headId: string, month: string): Promise<ExportRow[]> {
  const team = await listAssociates(headId)
  const { start, end } = monthRangeIST(month)
  const grouped = await daySessions()
    .aggregate<{ _id: ObjectId; totalKm: number; daysWorked: number }>([
      { $match: { userId: { $in: team.map((a) => a._id) }, startedAt: { $gte: start, $lt: end } } },
      {
        $group: {
          _id: '$userId',
          totalKm: { $sum: '$totalDistanceKm' },
          istDays: {
            $addToSet: { $dateToString: { format: '%Y-%m-%d', date: '$startedAt', timezone: '+05:30' } },
          },
        },
      },
      { $project: { totalKm: 1, daysWorked: { $size: '$istDays' } } },
    ])
    .toArray()
  const byId = new Map(grouped.map((g) => [g._id.toHexString(), g]))
  return team.map((a) => {
    const g = byId.get(a._id.toHexString())
    return { name: a.name, email: a.email, daysWorked: g?.daysWorked ?? 0, totalKm: g?.totalKm ?? 0 }
  })
}
