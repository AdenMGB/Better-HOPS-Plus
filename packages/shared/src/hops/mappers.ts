import { labelForRole, steamRangerGlossary } from '../glossary/steamRanger'
import type {
  CoverGap,
  MyTurn,
  OpsCalendarEntry,
  ServiceDay,
  Turn,
  TurnStatus,
} from '../types/index'
import type {
  HopsCalendarRow,
  HopsGapRow,
  HopsServiceRow,
  HopsTurnRow,
} from './rawTypes'

function mapStatus(code: string, assignee?: string | null, isMine?: boolean): TurnStatus {
  if (isMine) return 'mine'
  const c = code.toLowerCase()
  if (!assignee || c.includes('vacant') || c.includes('open')) return 'vacant'
  if (c.includes('offer')) return 'offered'
  if (assignee) return 'filled'
  return 'unknown'
}

function isCockleTrain(row: { serviceCode?: string; serviceName?: string; tags?: string[] }): boolean {
  const hay = `${row.serviceCode ?? ''} ${row.serviceName ?? ''} ${(row.tags ?? []).join(' ')}`.toLowerCase()
  return hay.includes('cockle') || hay.includes('goolwa') || hay.includes('vh')
}

export function mapServiceDay(row: HopsServiceRow): ServiceDay {
  const cockle = isCockleTrain(row)
  return {
    id: row.serviceId,
    date: row.serviceDate,
    label: row.serviceName,
    serviceCode: row.serviceCode,
    serviceName: row.serviceName,
    emphasis: cockle ? 'cockle-train' : 'standard',
    departTime: row.departureTime,
    routeSummary: row.route,
  }
}

export function mapTurn(row: HopsTurnRow, currentUserId?: string, currentName?: string): Turn {
  const mine =
    !!currentName &&
    !!row.volunteerName &&
    row.volunteerName.toLowerCase().includes(currentName.toLowerCase())
  return {
    id: row.turnId,
    serviceDayId: row.serviceId,
    date: row.serviceDate,
    role: row.roleCode,
    roleLabel: labelForRole(row.roleName || row.roleCode),
    period: row.periodName,
    rowLabel: row.gridRow,
    columnLabel: row.gridCol,
    assigneeName: row.volunteerName ?? undefined,
    status: mapStatus(row.statusCode, row.volunteerName, mine),
    notes: row.notes,
  }
}

export function mapMyTurn(row: HopsTurnRow, currentName?: string): MyTurn {
  const base = mapTurn(row, undefined, currentName)
  const startsAt = row.serviceDate + (row.periodName ? `T${guessPeriodStart(row.periodName)}` : '')
  return {
    ...base,
    status: 'mine',
    startsAt,
    endsAt: undefined,
  }
}

function guessPeriodStart(period: string): string {
  const match = period.match(/(\d{1,2}:\d{2})/)
  return match ? match[1] : '09:00:00'
}

export function mapCoverGap(row: HopsGapRow): CoverGap {
  let urgency: CoverGap['urgency'] = 'routine'
  const u = row.urgencyCode.toLowerCase()
  if (u.includes('critical') || u.includes('urgent')) urgency = 'critical'
  else if (u.includes('short')) urgency = 'short-notice'
  return {
    id: row.gapId,
    date: row.serviceDate,
    role: row.roleCode,
    roleLabel: labelForRole(row.roleName || row.roleCode),
    serviceName: row.serviceName,
    urgency,
    summary: row.description ?? `${row.roleName} on ${row.serviceName}`,
  }
}

export function mapCalendarEntry(row: HopsCalendarRow): OpsCalendarEntry {
  const cockle = isCockleTrain({ serviceCode: row.serviceCode, serviceName: row.title })
  let kind: OpsCalendarEntry['kind'] = 'other'
  const t = row.eventType.toLowerCase()
  if (t.includes('service') || t.includes('train')) kind = 'service'
  else if (t.includes('maint')) kind = 'maintenance'
  else if (t.includes('meet')) kind = 'meeting'

  return {
    id: row.eventId,
    date: row.eventDate,
    title: row.title,
    serviceCode: row.serviceCode,
    kind,
    emphasis: cockle ? 'cockle-train' : 'standard',
    description: row.details,
  }
}

export function glossaryForTurn(): string {
  return steamRangerGlossary.turn.plain
}