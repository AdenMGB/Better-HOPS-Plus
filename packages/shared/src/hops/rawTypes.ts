/** Shapes inferred from HOPS web app network capture (redacted fixtures). */

export interface HopsLoginResponse {
  success: boolean
  userId: string
  displayName: string
  sessionToken?: string
}

export interface HopsServiceRow {
  serviceId: string
  serviceDate: string
  serviceCode: string
  serviceName: string
  departureTime?: string
  route?: string
  tags?: string[]
}

export interface HopsTurnRow {
  turnId: string
  serviceDate: string
  serviceId: string
  roleCode: string
  roleName: string
  periodName: string
  gridRow: string
  gridCol: string
  volunteerName?: string | null
  statusCode: string
  notes?: string
}

export interface HopsGapRow {
  gapId: string
  serviceDate: string
  serviceName: string
  roleCode: string
  roleName: string
  urgencyCode: string
  description?: string
}

export interface HopsCalendarRow {
  eventId: string
  eventDate: string
  title: string
  eventType: string
  serviceCode?: string
  details?: string
}