import { describe, expect, it } from 'vitest'
import { addDaysIso, formatAdelaideDate } from './adelaideDateTime'

describe('adelaideDateTime', () => {
  it('formats dates for display', () => {
    expect(formatAdelaideDate('2026-03-15')).toMatch(/15/)
    expect(formatAdelaideDate('2026-03-15', 'long')).toMatch(/March/)
  })

  it('adds days in UTC-safe way', () => {
    expect(addDaysIso('2026-01-01', 1)).toBe('2026-01-02')
  })
})