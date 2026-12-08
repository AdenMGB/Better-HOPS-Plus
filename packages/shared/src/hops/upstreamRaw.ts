/** Raw JSON shapes from api.hops.org.au (from SPA source + redacted fixtures). */

export interface HopsAccountInfoUpstream {
  account?: {
    Id: number
    Username: string
    Fname: string
    Sname: string
    Email?: string
  }
  user?: {
    Id: number
    Account: { Fname: string; Sname: string }
  }
  railways: Array<{
    Id: number
    Name: string
    NameShort?: string
    Country?: string
    Timezone?: string
  }>
}

export interface HopsRosterRowUpstream {
  Published?: boolean
  Offered?: boolean
  Offer?: boolean
  Position: { Name: string; Department: { Name: string } }
  Column?: { Name: string }
  Row?: { Name: string }
  CompetenceLevel?: { Name: string }
  Turn: { Id: number; Remarks?: string | null }
  Status?: { Name: string; Colour?: string }
}

export interface HopsTurnUpstream {
  Date?: string
  Time?: string | null
  EndTime?: string | null
  Published?: boolean
  Calendar: {
    Notes?: string | null
    Timetable: { Id: number; Name: string; Colour?: string; Metadata?: string | null }
  }
  RosterRows: HopsRosterRowUpstream[]
}

export interface HopsAccountRostersUpstream {
  User?: {
    Id: number
    Account: { Fname: string; Sname: string }
  }
  Attributes?: {
    RequestUserIdSame: boolean
    ShowEmployeeColumn: boolean
    CanViewPublishedCalendar: boolean
  }
  Turns: HopsTurnUpstream[]
  Shifts?: Array<{ Date: string }>
}

export const HOPS_UPSTREAM_PATHS = {
  auth: '/api/auth',
  authPing: '/api/auth/ping',
  accountInfo: '/api/account/info',
  accountRosters: '/api/account/rosters',
  accountRostersFuture: '/api/account/rosters/future',
  accountRostersPast: '/api/account/rosters/past',
  accountRostersAll: '/api/account/rosters/all',
  notices: '/api/notices',
  raildaysCalendar: '/api/raildays/calendar',
} as const

export const DEFAULT_HOPS_API_BASE_AU = 'https://api.hops.org.au'