#!/usr/bin/env node
/**
 * Manual read-only HOPS smoke (never run in CI with real creds).
 */
const MUTATION_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])

function assertReadOnly(method, path) {
  const upper = method.toUpperCase()
  if (MUTATION_METHODS.has(upper)) {
    throw new Error(`Blocked ${upper} ${path}`)
  }
}

const base = process.env.HOPS_BASE_URL || 'https://hops.org.au'
const user = process.env.HOPS_SERVICE_USERNAME
const pass = process.env.HOPS_SERVICE_PASSWORD

if (!user || !pass) {
  console.error('Set HOPS_SERVICE_USERNAME and HOPS_SERVICE_PASSWORD')
  process.exit(1)
}

const path = '/api/profile'
assertReadOnly('GET', path)
const res = await fetch(`${base.replace(/\/$/, '')}${path}`, { method: 'GET' })
console.log('GET', path, res.status)
console.log('READ_ONLY smoke finished.')