export type TurnStatus = 'filled' | 'vacant' | 'offered' | 'mine' | 'unknown'

export interface ServiceDay {
  id: string
  date: string
  label: string
  serviceCode: string
  serviceName: string
  emphasis?: 'cockle-train' | 'standard'
  departTime?: string
  routeSummary?: string
}

export interface Turn {
  id: string
  serviceDayId: string
  date: string
  role: string
  roleLabel: string
  period: string
  rowLabel: string
  columnLabel: string
  assigneeName?: string
  status: TurnStatus
  notes?: string
}

export interface MyTurn extends Turn {
  startsAt: string
  endsAt?: string
}

export interface CoverGap {
  id: string
  date: string
  role: string
  roleLabel: string
  serviceName: string
  urgency: 'routine' | 'short-notice' | 'critical'
  summary: string
}

export interface OpsCalendarEntry {
  id: string
  date: string
  title: string
  serviceCode?: string
  kind: 'service' | 'maintenance' | 'meeting' | 'other'
  emphasis?: 'cockle-train' | 'standard'
  description?: string
}

export interface UserProfile {
  id: string
  displayName: string
  department?: string
}

export interface DashboardSummary {
  todayServices: ServiceDay[]
  nextTurn?: MyTurn
  gapCount: number
  syncMeta: SyncMeta
}

export interface SyncMeta {
  rosterMe?: string
  rosterGaps?: string
  calendar?: string
  dashboard?: string
}

export interface ApiEnvelope<T> {
  data: T
  syncMeta?: Partial<SyncMeta>
  cached?: boolean
  stale?: boolean
}