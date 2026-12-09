import { describe, expect, it } from 'vitest'
import { formatCount } from '@/lib/formatCount'

describe('formatCount', () => {
  it.each([
    [0, '0'],
    [526, '526'],
    [2800, '2.8k'],
    [10_000, '10k'],
    [1_250_000, '1.3m'],
  ])('%d → %s', (value, expected) => {
    expect(formatCount(value)).toBe(expected)
  })
})
