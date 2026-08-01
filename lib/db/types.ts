import type { ObjectId } from 'mongodb'

export type Role = 'associate' | 'branch_head'

/** A captured location. `capturedAt` is the device fix time — display only, never ordering. */
export interface GeoPoint {
  lat: number
  lng: number
  accuracy?: number
  capturedAt: Date
}

export interface User {
  _id: ObjectId
  name: string
  email: string
  passwordHash: string
  role: Role
  branchHeadId?: ObjectId
  createdAt: Date
}

export interface Lead {
  _id: ObjectId
  name: string
  contact: string
  location: { lat: number; lng: number }
  createdAt: Date
}

/** One leg of a day's route, computed at write time. */
export interface Segment {
  from: GeoPoint
  to: GeoPoint
  toActivityId?: ObjectId
  distanceKm: number
  provider: 'osrm' | 'haversine'
  geometry?: string
}

export interface DaySession {
  _id: ObjectId
  userId: ObjectId
  status: 'open' | 'closed'
  autoClosed: boolean
  startedAt: Date
  endedAt: Date | null
  tzOffsetMinutes: number
  startLocation: GeoPoint
  endLocation: GeoPoint | null
  segments: Segment[]
  totalDistanceKm: number
  createdAt: Date
  updatedAt: Date
}

export interface Activity {
  _id: ObjectId
  daySessionId: ObjectId
  userId: ObjectId
  leadId: ObjectId
  notes: string
  location: GeoPoint
  loggedAt: Date
  createdAt: Date
}
