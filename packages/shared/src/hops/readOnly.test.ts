import { describe, expect, it } from 'vitest'
import { assertHopsReadOnly, ReadOnlyViolationError } from './readOnly'

describe('assertHopsReadOnly', () => {
  it('allows GET roster', () => {
    expect(() => assertHopsReadOnly('GET', '/api/account/rosters/future')).not.toThrow()
  })

  it('allows session POST /api/auth', () => {
    expect(() => assertHopsReadOnly('POST', '/api/auth')).not.toThrow()
  })

  it('blocks volunteer POST', () => {
    expect(() => assertHopsReadOnly('POST', '/api/roster/volunteer')).toThrow(ReadOnlyViolationError)
  })

  it('blocks booking mutations', () => {
    expect(() => assertHopsReadOnly('GET', '/api/bookables/bookings/mine')).toThrow(
      ReadOnlyViolationError,
    )
  })
})