import { activities, daySessions, users } from './collections'

/**
 * Creates all indexes (idempotent). The partial unique index is the DB-level
 * guarantee that a user can never hold two open days, even under a race.
 */
export async function ensureIndexes(): Promise<void> {
  await users().createIndex({ email: 1 }, { unique: true })
  await daySessions().createIndex({ userId: 1, startedAt: -1 })
  await daySessions().createIndex(
    { userId: 1 },
    { unique: true, partialFilterExpression: { status: 'open' } },
  )
  await activities().createIndex({ userId: 1, loggedAt: -1 })
  await activities().createIndex({ daySessionId: 1 })
}
