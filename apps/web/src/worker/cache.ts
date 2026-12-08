import type { Env } from './types'

const DEFAULT_TTL_MS = 5 * 60 * 1000

export interface CacheResult<T> {
  data: T
  cached: boolean
  stale: boolean
  fetchedAt: number
}

export async function getCachedJson<T>(
  env: Env,
  key: string,
  sessionScope: string,
  ttlMs = DEFAULT_TTL_MS,
): Promise<CacheResult<T> | null> {
  const row = await env.DB.prepare(
    'SELECT json, fetched_at FROM cache_entries WHERE key = ? AND session_scope = ?',
  )
    .bind(key, sessionScope)
    .first<{ json: string; fetched_at: number }>()
  if (!row) return null
  const age = Date.now() - row.fetched_at
  return {
    data: JSON.parse(row.json) as T,
    cached: true,
    stale: age > ttlMs,
    fetchedAt: row.fetched_at,
  }
}

export async function putCachedJson(
  env: Env,
  key: string,
  sessionScope: string,
  data: unknown,
  etag?: string,
): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO cache_entries (key, json, fetched_at, etag, session_scope)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET json = excluded.json, fetched_at = excluded.fetched_at, etag = excluded.etag`,
  )
    .bind(key, JSON.stringify(data), Date.now(), etag ?? null, sessionScope)
    .run()
}

export async function touchSyncMeta(
  env: Env,
  sessionId: string,
  resource: string,
  payloadHash?: string,
): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO sync_meta (session_id, resource, updated_at, payload_hash)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(session_id, resource) DO UPDATE SET updated_at = excluded.updated_at, payload_hash = excluded.payload_hash`,
  )
    .bind(sessionId, resource, Date.now(), payloadHash ?? null)
    .run()
}

export async function getSyncMeta(env: Env, sessionId: string): Promise<Record<string, string>> {
  const { results } = await env.DB.prepare(
    'SELECT resource, updated_at FROM sync_meta WHERE session_id = ?',
  )
    .bind(sessionId)
    .all<{ resource: string; updated_at: number }>()
  const out: Record<string, string> = {}
  for (const row of results || []) {
    out[row.resource] = new Date(row.updated_at).toISOString()
  }
  return out
}