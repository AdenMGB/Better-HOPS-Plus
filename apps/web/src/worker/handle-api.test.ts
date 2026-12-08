import { describe, expect, it } from 'vitest'
import { assertHopsReadOnly, ReadOnlyViolationError } from '@bh/shared/hops/readOnly'

describe('READ_ONLY guard', () => {
  it('blocks POST to roster mutations', () => {
    expect(() => assertHopsReadOnly('POST', '/api/roster/mine')).toThrow(ReadOnlyViolationError)
  })

  it('allows GET profile', () => {
    expect(() => assertHopsReadOnly('GET', '/api/profile')).not.toThrow()
  })
})