import { assertHopsReadOnly } from '@bh/shared/hops/readOnly'
import { mapAccountInfoToWorkerProfile } from '@bh/shared/hops/upstreamMappers'
import { DEFAULT_HOPS_API_BASE_AU, HOPS_UPSTREAM_PATHS } from '@bh/shared/hops/upstreamRaw'
import type { Env } from './types'
import {
  fixtureCalendar,
  fixtureProfile,
  fixtureRosterGaps,
  fixtureRosterMine,
  fixtureServicesToday,
} from './fixtures'

const FIXTURE_MAP: Record<string, unknown> = {
  '/api/account/info': fixtureProfile,
  '/api/profile': fixtureProfile,
  '/api/account/rosters': fixtureServicesToday,
  '/api/services/day': fixtureServicesToday,
  '/api/account/rosters/future': fixtureRosterMine,
  '/api/roster/mine': fixtureRosterMine,
  '/api/roster/gaps': fixtureRosterGaps,
  '/api/operations/calendar': fixtureCalendar,
}

function useFixtures(env: Env): boolean {
  return env.HOPS_USE_FIXTURES === 'true' || !env.HOPS_SERVICE_USERNAME
}

function apiBase(env: Env): string {
  return (env.HOPS_API_BASE_URL || env.HOPS_BASE_URL || DEFAULT_HOPS_API_BASE_AU).replace(/\/$/, '')
}

export type HopsWorkerProfile = ReturnType<typeof mapAccountInfoToWorkerProfile>

export async function hopsLogin(env: Env, username: string, password: string): Promise<{
  profile: HopsWorkerProfile
  cookieBlob: string
}> {
  if (useFixtures(env)) {
    return {
      profile: {
        userId: fixtureProfile.userId,
        displayName: username || fixtureProfile.displayName,
        department: fixtureProfile.department,
      },
      cookieBlob: `fixture:${username}`,
    }
  }
  const base = apiBase(env)
  assertHopsReadOnly('POST', HOPS_UPSTREAM_PATHS.auth)
  const loginRes = await fetch(`${base}${HOPS_UPSTREAM_PATHS.auth}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  if (!loginRes.ok) {
    throw new Error('HOPS login failed')
  }
  const loginJson = (await loginRes.json()) as { auth?: string }
  const token = loginJson.auth
  if (!token) throw new Error('HOPS login missing auth token')
  const profileRaw = await hopsGet(env, HOPS_UPSTREAM_PATHS.accountInfo, token)
  const mapped = mapAccountInfoToWorkerProfile(profileRaw as never)
  return {
    profile: {
      ...mapped,
      department: mapped.department ?? 'SteamRanger',
    },
    cookieBlob: token,
  }
}

export async function hopsGet(
  env: Env,
  path: string,
  hopsAuthToken?: string,
): Promise<unknown> {
  assertHopsReadOnly('GET', path)
  if (useFixtures(env)) {
    const basePath = path.split('?')[0]
    if (FIXTURE_MAP[basePath]) return FIXTURE_MAP[basePath]
    throw new Error(`No fixture for ${path}`)
  }
  const base = apiBase(env)
  const res = await fetch(`${base}${path}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      ...(hopsAuthToken ? { 'Hops-Auth': hopsAuthToken } : {}),
    },
  })
  if (!res.ok) throw new Error(`HOPS ${path} ${res.status}`)
  return res.json()
}