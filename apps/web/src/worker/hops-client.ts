import { assertHopsReadOnly } from '@bh/shared/hops/readOnly'
import type { Env } from './types'
import {
  fixtureCalendar,
  fixtureProfile,
  fixtureRosterGaps,
  fixtureRosterMine,
  fixtureServicesToday,
} from './fixtures'

const FIXTURE_MAP: Record<string, unknown> = {
  '/api/profile': fixtureProfile,
  '/api/services/day': fixtureServicesToday,
  '/api/roster/mine': fixtureRosterMine,
  '/api/roster/gaps': fixtureRosterGaps,
  '/api/operations/calendar': fixtureCalendar,
}

function useFixtures(env: Env): boolean {
  return env.HOPS_USE_FIXTURES === 'true' || !env.HOPS_SERVICE_USERNAME
}

export async function hopsLogin(env: Env, username: string, password: string): Promise<{
  profile: typeof fixtureProfile
  cookieBlob: string
}> {
  if (useFixtures(env)) {
    return {
      profile: { ...fixtureProfile, displayName: username || fixtureProfile.displayName },
      cookieBlob: `fixture:${username}`,
    }
  }
  const base = env.HOPS_BASE_URL.replace(/\/$/, '')
  const form = new URLSearchParams({ UserName: username, Password: password })
  assertHopsReadOnly('POST', '/Account/Login')
  const loginRes = await fetch(`${base}/Account/Login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
    redirect: 'manual',
  })
  const cookies = loginRes.headers.get('Set-Cookie') || ''
  if (!cookies && loginRes.status >= 400) {
    throw new Error('HOPS login failed')
  }
  const profile = await hopsGet(env, '/api/profile', cookies)
  return { profile: profile as typeof fixtureProfile, cookieBlob: cookies }
}

export async function hopsGet(
  env: Env,
  path: string,
  cookieBlob?: string,
): Promise<unknown> {
  assertHopsReadOnly('GET', path)
  if (useFixtures(env)) {
    const basePath = path.split('?')[0]
    if (FIXTURE_MAP[basePath]) return FIXTURE_MAP[basePath]
    throw new Error(`No fixture for ${path}`)
  }
  const base = env.HOPS_BASE_URL.replace(/\/$/, '')
  const res = await fetch(`${base}${path}`, {
    method: 'GET',
    headers: cookieBlob ? { Cookie: cookieBlob } : undefined,
  })
  if (!res.ok) throw new Error(`HOPS ${path} ${res.status}`)
  return res.json()
}