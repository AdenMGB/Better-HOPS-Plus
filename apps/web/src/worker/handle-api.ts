import {
  mapCalendarEntry,
  mapCoverGap,
  mapMyTurn,
  mapServiceDay,
} from '@bh/shared/hops/mappers'
import { todayAdelaideIso, addDaysIso } from '@bh/shared/utils/adelaideDateTime'
import type { ApiEnvelope, DashboardSummary } from '@bh/shared/types'
import type { HopsCalendarRow, HopsGapRow, HopsServiceRow, HopsTurnRow } from '@bh/shared/hops/rawTypes'
import { getCachedJson, getSyncMeta, putCachedJson, touchSyncMeta } from './cache'
import { hopsGet, hopsLogin } from './hops-client'
import { destroySession, getHopsCookieBlob, issueSessionCookie, readSession } from './session'
import type { Env } from './types'

function json<T>(data: ApiEnvelope<T>, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  })
}

function unauthorized(): Response {
  return new Response(JSON.stringify({ error: 'unauthorized' }), {
    status: 401,
    headers: { 'Content-Type': 'application/json' },
  })
}

async function withAuth<T>(
  request: Request,
  env: Env,
  handler: (session: NonNullable<Awaited<ReturnType<typeof readSession>>>, cookie: string) => Promise<T>,
): Promise<Response> {
  const session = await readSession(request, env)
  if (!session) return unauthorized()
  const cookie = (await getHopsCookieBlob(env, session)) || ''
  const data = await handler(session, cookie)
  const syncMeta = await getSyncMeta(env, session.sid)
  return json({ data, syncMeta })
}

export async function handleApiRequest(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url)
  const path = url.pathname

  if (path === '/api/health' && request.method === 'GET') {
    return json({
      data: {
        ok: true,
        hopsFixtures: env.HOPS_USE_FIXTURES === 'true',
      },
    })
  }

  if (path === '/api/auth/login' && request.method === 'POST') {
    const body = (await request.json()) as { username?: string; password?: string }
    if (!body.username || !body.password) {
      return json({ data: null as never }, 400)
    }
    try {
      const { profile, cookieBlob } = await hopsLogin(env, body.username, body.password)
      const setCookie = await issueSessionCookie(
        env,
        {
          userId: profile.userId,
          displayName: profile.displayName,
        },
        cookieBlob,
        request,
      )
      return json(
        { data: { id: profile.userId, displayName: profile.displayName, department: profile.department } },
        200,
        { 'Set-Cookie': setCookie },
      )
    } catch {
      return json({ data: null as never }, 401)
    }
  }

  if (path === '/api/auth/logout' && request.method === 'POST') {
    const clear = await destroySession(request, env)
    return json({ data: { ok: true as const } }, 200, { 'Set-Cookie': clear })
  }

  if (path === '/api/me' && request.method === 'GET') {
    const session = await readSession(request, env)
    if (!session) return unauthorized()
    return json({
      data: { id: session.userId, displayName: session.displayName },
    })
  }

  if (path === '/api/roster/me' && request.method === 'GET') {
    return withAuth(request, env, async (session, cookie) => {
      const cacheKey = `roster:me:${url.search}`
      const cached = await getCachedJson<{ turns: HopsTurnRow[] }>(env, cacheKey, session.sid)
      if (cached && !cached.stale) {
        return cached.data.turns.map((t) => mapMyTurn(t, session.displayName))
      }
      const raw = (await hopsGet(env, `/api/roster/mine${url.search || ''}`, cookie)) as {
        turns: HopsTurnRow[]
      }
      const mapped = raw.turns.map((t) => mapMyTurn(t, session.displayName))
      await putCachedJson(env, cacheKey, session.sid, raw)
      await touchSyncMeta(env, session.sid, 'rosterMe')
      if (cached?.stale) {
        ctx.waitUntil(putCachedJson(env, cacheKey, session.sid, raw))
      }
      return mapped
    })
  }

  if (path === '/api/roster/gaps' && request.method === 'GET') {
    return withAuth(request, env, async (session, cookie) => {
      const cacheKey = `roster:gaps:${url.search}`
      const cached = await getCachedJson<{ gaps: HopsGapRow[] }>(env, cacheKey, session.sid)
      if (cached && !cached.stale) {
        return cached.data.gaps.map(mapCoverGap)
      }
      const raw = (await hopsGet(env, `/api/roster/gaps${url.search || ''}`, cookie)) as {
        gaps: HopsGapRow[]
      }
      await putCachedJson(env, cacheKey, session.sid, raw)
      await touchSyncMeta(env, session.sid, 'rosterGaps')
      return raw.gaps.map(mapCoverGap)
    })
  }

  if (path === '/api/calendar' && request.method === 'GET') {
    return withAuth(request, env, async (session, cookie) => {
      const from = url.searchParams.get('from') || todayAdelaideIso()
      const to = url.searchParams.get('to') || addDaysIso(from, 60)
      const q = `?from=${from}&to=${to}`
      const cacheKey = `calendar:${q}`
      const cached = await getCachedJson<{ events: HopsCalendarRow[] }>(env, cacheKey, session.sid)
      if (cached && !cached.stale) {
        return cached.data.events.map(mapCalendarEntry)
      }
      const raw = (await hopsGet(env, `/api/operations/calendar${q}`, cookie)) as {
        events: HopsCalendarRow[]
      }
      await putCachedJson(env, cacheKey, session.sid, raw)
      await touchSyncMeta(env, session.sid, 'calendar')
      return raw.events.map(mapCalendarEntry)
    })
  }

  if (path === '/api/services/today' && request.method === 'GET') {
    return withAuth(request, env, async (session, cookie) => {
      const date = todayAdelaideIso()
      const cacheKey = `services:today:${date}`
      const cached = await getCachedJson<{ services: HopsServiceRow[] }>(env, cacheKey, session.sid)
      let servicesRaw: { services: HopsServiceRow[] }
      if (cached && !cached.stale) {
        servicesRaw = cached.data
      } else {
        servicesRaw = (await hopsGet(env, `/api/services/day?date=${date}`, cookie)) as {
          services: HopsServiceRow[]
        }
        await putCachedJson(env, cacheKey, session.sid, servicesRaw)
      }
      const gapsRaw = (await hopsGet(env, '/api/roster/gaps', cookie)) as { gaps: HopsGapRow[] }
      const mineRaw = (await hopsGet(env, '/api/roster/mine', cookie)) as { turns: HopsTurnRow[] }
      const todayServices = servicesRaw.services.map(mapServiceDay)
      const myTurns = mineRaw.turns.map((t) => mapMyTurn(t, session.displayName))
      const nextTurn = myTurns.sort((a, b) => a.date.localeCompare(b.date))[0]
      const summary: DashboardSummary = {
        todayServices,
        nextTurn,
        gapCount: gapsRaw.gaps.length,
        syncMeta: await getSyncMeta(env, session.sid),
      }
      await touchSyncMeta(env, session.sid, 'dashboard')
      return summary
    })
  }

  return json({ data: null as never }, 404)
}