import { describe, expect, it } from 'vitest'
import { mapCoverGap, mapMyTurn, mapServiceDay } from './mappers'
import type { HopsGapRow, HopsServiceRow, HopsTurnRow } from './rawTypes'

describe('hops mappers', () => {
  it('highlights Cockle Train services', () => {
    const row: HopsServiceRow = {
      serviceId: '1',
      serviceDate: '2026-06-01',
      serviceCode: 'CT',
      serviceName: 'Cockle Train',
    }
    expect(mapServiceDay(row).emphasis).toBe('cockle-train')
  })

  it('marks my turns', () => {
    const row: HopsTurnRow = {
      turnId: 't1',
      serviceDate: '2026-06-01',
      serviceId: 's1',
      roleCode: 'GRD',
      roleName: 'Guard',
      periodName: 'AM',
      gridRow: 'A',
      gridCol: '1',
      volunteerName: 'Alex Volunteer',
      statusCode: 'ok',
    }
    const mine = mapMyTurn(row, 'Alex Volunteer')
    expect(mine.status).toBe('mine')
  })

  it('maps gap urgency', () => {
    const row: HopsGapRow = {
      gapId: 'g1',
      serviceDate: '2026-06-01',
      serviceName: 'Cockle',
      roleCode: 'GRD',
      roleName: 'Guard',
      urgencyCode: 'short-notice',
    }
    expect(mapCoverGap(row).urgency).toBe('short-notice')
  })
})