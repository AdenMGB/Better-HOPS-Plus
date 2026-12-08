import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { mapMyTurn } from './mappers'
import type { HopsAccountInfoUpstream, HopsAccountRostersUpstream } from './upstreamRaw'
import {
  mapAccountInfoToWorkerProfile,
  mapAccountRostersToTurnRows,
  mapActiveRostersToServiceRows,
} from './upstreamMappers'

const upstreamDir = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../../docs/hops-api/fixtures/upstream',
)

function load<T>(name: string): T {
  return JSON.parse(readFileSync(join(upstreamDir, name), 'utf8')) as T
}

describe('HOPS upstream mappers', () => {
  it('maps account info to worker profile', () => {
    const raw = load<HopsAccountInfoUpstream>('account-info.redacted.json')
    const profile = mapAccountInfoToWorkerProfile(raw)
    expect(profile.displayName).toBe('Alex Volunteer')
    expect(profile.userId).toBe('20001')
    expect(profile.department).toBe('EHR')
  })

  it('maps future rosters to HopsTurnRow then MyTurn', () => {
    const raw = load<HopsAccountRostersUpstream>('rosters-future.redacted.json')
    const rows = mapAccountRostersToTurnRows(raw)
    expect(rows).toHaveLength(1)
    expect(rows[0].roleName).toBe('Guard')
    expect(rows[0].serviceId).toBeTruthy()
    const mine = mapMyTurn(rows[0], 'Alex Volunteer')
    expect(mine.status).toBe('mine')
    expect(mine.roleLabel).toMatch(/guard/i)
  })

  it('maps active rosters to service rows for today', () => {
    const raw = load<HopsAccountRostersUpstream>('rosters-active.redacted.json')
    const services = mapActiveRostersToServiceRows(raw, '2026-12-08')
    expect(services).toHaveLength(1)
    expect(services[0].serviceName).toBe('Cockle Train')
    expect(services[0].tags).toContain('cockle')
  })
})