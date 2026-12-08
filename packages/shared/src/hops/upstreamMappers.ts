import type { HopsServiceRow, HopsTurnRow } from './rawTypes'
import type {
  HopsAccountInfoUpstream,
  HopsAccountRostersUpstream,
  HopsRosterRowUpstream,
  HopsTurnUpstream,
} from './upstreamRaw'

function formatTime(value: string | null | undefined): string | undefined {
  if (!value) return undefined
  const [h, m] = value.split(':')
  return h && m ? `${h}:${m}` : undefined
}

function statusCode(row: HopsRosterRowUpstream, turn?: HopsTurnUpstream): string {
  if (row.Published === false || turn?.Published === false) return 'unconfirmed'
  if (row.Offered || row.Offer) return 'offered'
  const name = row.Status?.Name?.toLowerCase() ?? ''
  if (name.includes('vacant')) return 'vacant'
  return row.Status?.Name?.toLowerCase() ?? 'confirmed'
}

export function mapAccountInfoToWorkerProfile(raw: HopsAccountInfoUpstream): {
  userId: string
  displayName: string
  department: string
} {
  const account = raw.account
  const user = raw.user
  const displayName = [account?.Fname ?? user?.Account.Fname, account?.Sname ?? user?.Account.Sname]
    .filter(Boolean)
    .join(' ')
    .trim()
  return {
    userId: String(user?.Id ?? account?.Id ?? ''),
    displayName: displayName || account?.Username || 'Volunteer',
    department: raw.railways[0]?.NameShort ?? raw.railways[0]?.Name ?? '',
  }
}

function mapRowToHopsTurnRow(
  turn: HopsTurnUpstream,
  row: HopsRosterRowUpstream,
  volunteerName: string,
): HopsTurnRow {
  const timetable = turn.Calendar.Timetable
  return {
    turnId: String(row.Turn.Id),
    serviceId: String(timetable.Id),
    serviceDate: turn.Date ?? '',
    roleCode: row.Position.Name.replace(/\s+/g, '_').toUpperCase(),
    roleName: row.Position.Name,
    periodName: [formatTime(turn.Time), row.Column?.Name].filter(Boolean).join(' ') || row.Column?.Name || '',
    gridRow: row.Row?.Name || row.Position.Department.Name,
    gridCol: row.Column?.Name || '',
    volunteerName,
    statusCode: statusCode(row, turn),
    notes: row.Turn.Remarks ?? turn.Calendar.Notes ?? undefined,
  }
}

export function mapAccountRostersToTurnRows(
  raw: HopsAccountRostersUpstream,
): HopsTurnRow[] {
  const volunteerName = raw.User
    ? `${raw.User.Account.Fname} ${raw.User.Account.Sname}`.trim()
    : ''
  const rows: HopsTurnRow[] = []
  for (const turn of raw.Turns ?? []) {
    for (const row of turn.RosterRows ?? []) {
      rows.push(mapRowToHopsTurnRow(turn, row, volunteerName))
    }
  }
  return rows
}

export function mapActiveRostersToServiceRows(
  raw: HopsAccountRostersUpstream,
  operatingDate: string,
): HopsServiceRow[] {
  const byTimetable = new Map<string, HopsServiceRow>()
  for (const turn of raw.Turns ?? []) {
    if (turn.Date !== operatingDate) continue
    const t = turn.Calendar.Timetable
    if (!byTimetable.has(String(t.Id))) {
      byTimetable.set(String(t.Id), {
        serviceId: String(t.Id),
        serviceDate: operatingDate,
        serviceCode: t.Name.replace(/\s+/g, '').slice(0, 6).toUpperCase(),
        serviceName: t.Name,
        departureTime: formatTime(turn.Time),
        route: t.Metadata ?? undefined,
        tags: t.Name.toLowerCase().includes('cockle') ? ['cockle'] : undefined,
      })
    }
  }
  return [...byTimetable.values()]
}