#!/usr/bin/env node
/**
 * READ_ONLY live smoke — api.hops.org.au JSON API only (never CI with real creds).
 */
import { readFileSync, existsSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const devVarsPaths = [join(root, 'apps/web/.dev.vars'), join(root, '.dev.vars')]

for (const p of devVarsPaths) {
  if (!existsSync(p)) continue
  for (const line of readFileSync(p, 'utf8').split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('#')) continue
    const i = t.indexOf('=')
    if (i === -1) continue
    const key = t.slice(0, i).trim()
    if (!process.env[key]) process.env[key] = t.slice(i + 1).trim()
  }
}

const base = (process.env.HOPS_API_BASE_URL || 'https://api.hops.org.au').replace(/\/$/, '')
const user = process.env.HOPS_SERVICE_USERNAME
const pass = process.env.HOPS_SERVICE_PASSWORD
const totp = process.env.HOPS_SERVICE_TOTP

const SAFE_GETS = [
  '/api/account/info',
  '/api/account/rosters',
  '/api/account/rosters/future',
  '/api/notices',
  '/api/raildays/calendar',
]

function assertReadOnly(method, path) {
  const upper = method.toUpperCase()
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(upper) && path !== '/api/auth') {
    throw new Error(`Blocked ${upper} ${path}`)
  }
}

if (!user || !pass) {
  console.error('Set HOPS_SERVICE_USERNAME and HOPS_SERVICE_PASSWORD in apps/web/.dev.vars')
  process.exit(1)
}

const loginBody = { username: user, password: pass }
if (totp) loginBody.totp = totp

assertReadOnly('POST', '/api/auth')
const loginRes = await fetch(`${base}/api/auth`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  body: JSON.stringify(loginBody),
})
if (!loginRes.ok) {
  console.error('Login failed', loginRes.status, await loginRes.text())
  process.exit(1)
}
const { auth: token } = await loginRes.json()
if (!token) {
  console.error('No auth token')
  process.exit(1)
}

const outDir = join(root, 'docs/hops-api/fixtures/upstream')
for (const path of SAFE_GETS) {
  assertReadOnly('GET', path)
  const res = await fetch(`${base}${path}`, {
    headers: { Accept: 'application/json', 'Hops-Auth': token },
  })
  const text = await res.text()
  console.log('GET', path, res.status, text.slice(0, 100))
  if (res.ok) {
    const file = path.replace(/^\/api\//, '').replace(/\//g, '-') + '.live.json'
    writeFileSync(join(outDir, file), text)
  }
}

console.log('READ_ONLY smoke finished.')