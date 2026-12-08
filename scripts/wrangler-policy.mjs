import { readFileSync } from 'node:fs'

const files = ['apps/web/wrangler.toml', 'packages/db/wrangler.toml']

function section(text, header) {
  const start = text.indexOf(header)
  if (start === -1) return ''
  const rest = text.slice(start + header.length)
  const next = rest.search(/\n\[/)
  return next === -1 ? rest : rest.slice(0, next)
}

function fail(file, message) {
  console.error(`${file}: ${message}`)
  return false
}

let ok = true

for (const file of files) {
  const text = readFileSync(file, 'utf8')
  const d1 = section(text, '[[d1_databases]]')

  if (!d1) ok = fail(file, 'missing [[d1_databases]]')
  else {
    if (!/binding\s*=\s*"DB"/.test(d1)) ok = fail(file, 'D1 binding must be named DB')
    if (!/database_name\s*=\s*"better-hops-db"/.test(d1)) ok = fail(file, 'D1 database_name must be better-hops-db')
  }

  if (/r2\.dev/.test(text)) ok = fail(file, 'r2.dev public bucket URL is not allowed')
}

if (!ok) process.exit(1)
console.log('Wrangler policy ok: D1 binding DB, better-hops-db.')