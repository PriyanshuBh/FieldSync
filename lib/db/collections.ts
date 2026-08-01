import type { Collection } from 'mongodb'
import { getDb } from './client'
import type { Activity, DaySession, Lead, User } from './types'

export const users = (): Collection<User> => getDb().collection<User>('users')
export const leads = (): Collection<Lead> => getDb().collection<Lead>('leads')
export const daySessions = (): Collection<DaySession> => getDb().collection<DaySession>('daySessions')
export const activities = (): Collection<Activity> => getDb().collection<Activity>('activities')
