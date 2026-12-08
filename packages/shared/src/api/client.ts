import type { ApiEnvelope, DashboardSummary, CoverGap, MyTurn, OpsCalendarEntry, UserProfile } from '../types/index'

export interface ApiClientOptions {
  baseUrl?: string
  fetchImpl?: typeof fetch
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

function resolveBase(baseUrl?: string): string {
  if (baseUrl) return baseUrl.replace(/\/$/, '')
  if (typeof window !== 'undefined' && window.location?.origin) return window.location.origin
  return 'http://localhost:8787'
}

async function request<T>(
  path: string,
  init: RequestInit & { baseUrl?: string; fetchImpl?: typeof fetch } = {},
): Promise<ApiEnvelope<T>> {
  const { baseUrl, fetchImpl = fetch, ...rest } = init
  const url = `${resolveBase(baseUrl)}${path}`
  const res = await fetchImpl(url, {
    credentials: 'include',
    headers: { Accept: 'application/json', ...(rest.headers as HeadersInit) },
    ...rest,
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new ApiError(text || res.statusText, res.status)
  }
  return res.json() as Promise<ApiEnvelope<T>>
}

export function createApiClient(options: ApiClientOptions = {}) {
  const baseUrl = options.baseUrl
  const fetchImpl = options.fetchImpl ?? fetch

  const get = <T>(path: string) => request<T>(path, { baseUrl, fetchImpl })

  return {
    login: (username: string, password: string) =>
      request<UserProfile>('/api/auth/login', {
        method: 'POST',
        baseUrl,
        fetchImpl,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      }),
    logout: () =>
      request<{ ok: true }>('/api/auth/logout', { method: 'POST', baseUrl, fetchImpl }),
    me: () => get<UserProfile>('/api/me'),
    rosterMe: () => get<MyTurn[]>('/api/roster/me'),
    rosterGaps: () => get<CoverGap[]>('/api/roster/gaps'),
    calendar: (from: string, to: string) =>
      get<OpsCalendarEntry[]>(`/api/calendar?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`),
    servicesToday: () => get<DashboardSummary>('/api/services/today'),
  }
}

export type ApiClient = ReturnType<typeof createApiClient>