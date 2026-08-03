export interface PointDto {
  lat: number
  lng: number
  accuracy?: number
  capturedAt: string
}

export interface SegmentDto {
  from: PointDto
  to: PointDto
  toActivityId?: string
  distanceKm: number
  provider: 'osrm' | 'haversine'
  geometry?: string
}

export interface SessionDto {
  _id: string
  userId: string
  status: 'open' | 'closed'
  autoClosed: boolean
  startedAt: string
  endedAt: string | null
  tzOffsetMinutes: number
  startLocation: PointDto
  endLocation: PointDto | null
  segments: SegmentDto[]
  totalDistanceKm: number
}

export interface TimelineEntryDto {
  type: 'start' | 'activity' | 'end'
  at: string
  point: PointDto
  activityId?: string
  leadName?: string
  notes?: string
}

export interface DayDetailDto {
  session: SessionDto
  timeline: TimelineEntryDto[]
}

export interface LeadDto {
  _id: string
  name: string
  contact: string
  location: { lat: number; lng: number }
}

export interface TeamActivityDto {
  id: string
  associateId: string
  associateName: string
  leadName: string
  notes: string
  loggedAt: string
  location: PointDto
}

export interface DailyDistanceDto {
  associateId: string
  name: string
  sessionCount: number
  totalKm: number
  anyAutoClosed: boolean
}

export interface AssociateDto {
  _id: string
  name: string
  email: string
}
