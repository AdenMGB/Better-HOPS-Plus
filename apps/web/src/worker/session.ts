import type { Env, SessionPayload } from './types'
import {
  decodeSessionPayload,
  encodeSessionPayload,
  encryptBlob,
  signSession,
  verifySession,
} from './crypto'

const COOKIE = 'bh_session'
const TTL_MS = 7 * 24 * 60 * 60 * 1000

function signingSecret(env: Env): string {
  return env.SESSION_SIGNING_SECRET || 'dev-insecure-change-me'
}

function sessionCookieFlags(request: Request): string {
  const secure =
    new URL(request.url).protocol === 'https:' || request.headers.get('X-Forwarded-Proto') === 'https'
  return `Path=/; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`
}

export async function issueSessionCookie(
  env: Env,
  user: { userId: string; displayName: string },
  hopsCookieBlob: string,
  request: Request,
): Promise<string> {
  const sid = crypto.randomUUID()
  const exp = Date.now() + TTL_MS
  const encrypted = await encryptBlob(hopsCookieBlob, signingSecret(env))
  await env.DB.prepare(
    `INSERT INTO sessions (id, user_id, display_name, hops_cookie_blob, created_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
  )
    .bind(sid, user.userId, user.displayName, encrypted, Date.now(), exp)
    .run()

  const payload = encodeSessionPayload({ sid, userId: user.userId, displayName: user.displayName, exp })
  const sig = await signSession(payload, signingSecret(env))
  return `${COOKIE}=${payload}.${sig}; ${sessionCookieFlags(request)}; Max-Age=${TTL_MS / 1000}`
}

export async function readSession(request: Request, env: Env): Promise<SessionPayload | null> {
  const cookie = request.headers.get('Cookie') || ''
  const match = cookie.match(new RegExp(`${COOKIE}=([^;]+)`))
  if (!match) return null
  const token = match[1]
  const [body, sig] = token.split('.')
  if (!body || !sig) return null
  if (!(await verifySession(token, signingSecret(env)))) return null
  const decoded = decodeSessionPayload(body)
  if (!decoded) return null
  const exp = Number(decoded.exp)
  if (!exp || exp < Date.now()) return null
  return {
    sid: String(decoded.sid),
    userId: String(decoded.userId),
    displayName: String(decoded.displayName),
    exp,
  }
}

export async function destroySession(request: Request, env: Env): Promise<string> {
  const session = await readSession(request, env)
  if (session) {
    await env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(session.sid).run()
  }
  return `${COOKIE}=; ${sessionCookieFlags(request)}; Max-Age=0`
}

export async function getHopsCookieBlob(env: Env, session: SessionPayload): Promise<string | null> {
  const row = await env.DB.prepare(
    'SELECT hops_cookie_blob FROM sessions WHERE id = ? AND expires_at > ?',
  )
    .bind(session.sid, Date.now())
    .first<{ hops_cookie_blob: string }>()
  if (!row) return null
  try {
    return await decryptBlob(row.hops_cookie_blob, signingSecret(env))
  } catch {
    return null
  }
}

async function decryptBlob(blob: string, secret: string): Promise<string> {
  const { decryptBlob: dec } = await import('./crypto')
  return dec(blob, secret)
}