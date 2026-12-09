#!/usr/bin/env node
/**
 * Ensures apps/web and packages/db wrangler.toml use a real D1 database_id.
 * Order: D1_DATABASE_ID env → lookup existing remote DB → create better-hops-db.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const PLACEHOLDER = '00000000-0000-4000-8000-0000000b0001'
const DB_NAME = 'better-hops-db'
const WRANGLER_FILES = ['apps/web/wrangler.toml', 'packages/db/wrangler.toml']
const UUID_RE =
  /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/

function wrangler(args) {
  return execFileSync('pnpm', ['exec', 'wrangler', ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: process.env
  })
}

function usesPlaceholder(file) {
  const text = readFileSync(file, 'utf8')
  return text.includes(`database_id = "${PLACEHOLDER}"`)
}

function patchDatabaseId(databaseId) {
  for (const file of WRANGLER_FILES) {
    let text = readFileSync(file, 'utf8')
    text = text.replace(
      new RegExp(`database_id = "${PLACEHOLDER}"`, 'g'),
      `database_id = "${databaseId}"`
    )
    writeFileSync(file, text)
    console.log(`Patched database_id in ${file}.`)
  }
}

function assertNoPlaceholder() {
  for (const file of WRANGLER_FILES) {
    if (usesPlaceholder(file)) {
      console.error(
        `::error::${file} still uses the placeholder D1 database_id (${PLACEHOLDER}).`
      )
      process.exit(1)
    }
  }
}

function findRemoteDatabaseId() {
  let raw
  try {
    raw = wrangler(['d1', 'list', '--json'])
  } catch (err) {
    const message = err.stderr?.toString() || err.message
    console.error(`::warning::Could not list D1 databases: ${message}`)
    return null
  }

  let databases
  try {
    databases = JSON.parse(raw)
  } catch {
    console.error('::warning::wrangler d1 list --json returned non-JSON output.')
    return null
  }

  if (!Array.isArray(databases)) return null
  const match = databases.find((row) => row?.name === DB_NAME)
  return match?.uuid && UUID_RE.test(match.uuid) ? match.uuid : null
}

function createRemoteDatabase() {
  try {
    const out = wrangler(['d1', 'create', DB_NAME, '--location', 'oc'])
    const m = out.match(
      /[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}/
    )
    if (m) return m[0]
  } catch (err) {
    const stderr = err.stderr?.toString() || ''
    if (/already exists|unique constraint/i.test(stderr + err.message)) {
      return findRemoteDatabaseId()
    }
    console.error(`::error::wrangler d1 create failed: ${stderr || err.message}`)
    process.exit(1)
  }
  return findRemoteDatabaseId()
}

const envId = process.env.D1_DATABASE_ID?.trim()
if (envId) {
  if (!UUID_RE.test(envId)) {
    console.error('::error::D1_DATABASE_ID is set but is not a valid UUID.')
    process.exit(1)
  }
  const needsPatch = WRANGLER_FILES.some(usesPlaceholder)
  if (needsPatch) patchDatabaseId(envId)
  assertNoPlaceholder()
  console.log('D1 database_id resolved from D1_DATABASE_ID.')
  process.exit(0)
}

if (!WRANGLER_FILES.some(usesPlaceholder)) {
  console.log('D1 database_id already set in wrangler.toml files.')
  process.exit(0)
}

if (!process.env.CLOUDFLARE_API_TOKEN || !process.env.CLOUDFLARE_ACCOUNT_ID) {
  console.error(
    '::error::Placeholder D1 id and no D1_DATABASE_ID. Set GitHub variable D1_DATABASE_ID or configure Cloudflare credentials for auto-provision.'
  )
  process.exit(1)
}

let databaseId = findRemoteDatabaseId()
if (!databaseId) {
  console.log(`Remote D1 "${DB_NAME}" not found; creating (location oc).`)
  databaseId = createRemoteDatabase()
}

if (!databaseId || !UUID_RE.test(databaseId)) {
  console.error('::error::Could not resolve a D1 database_id for better-hops-db.')
  process.exit(1)
}

patchDatabaseId(databaseId)
assertNoPlaceholder()
console.log(
  `D1 database_id resolved via Cloudflare API (${databaseId}). Consider saving it as repository variable D1_DATABASE_ID.`
)