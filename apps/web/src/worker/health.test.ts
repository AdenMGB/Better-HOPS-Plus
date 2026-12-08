import { describe, expect, it } from 'vitest'
import { handleApiRequest } from './handle-api'
import type { Env } from './types'

const env = {
  HOPS_USE_FIXTURES: 'true',
  DB: {} as Env['DB'],
} as Env

describe('/api/health', () => {
  it('returns ok without auth', async () => {
    const res = await handleApiRequest(
      new Request('http://localhost/api/health'),
      env,
      { waitUntil: () => {}, passThroughOnException: () => {} } as ExecutionContext,
    )
    expect(res.status).toBe(200)
    const body = (await res.json()) as { data: { ok: boolean } }
    expect(body.data.ok).toBe(true)
  })
})