// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { moodOf, pushRecent } from './mood'

describe('moodOf', () => {
  it('is silent before the first grade', () => {
    expect(moodOf([], 0)).toBeNull()
  })
  it('burns on a clean streak and sinks on misses', () => {
    expect(moodOf([5, 5, 5, 5], 20)).toBe('🔥')
    expect(moodOf([5, 5, 5, -2], 13)).toBe('😄')
    expect(moodOf([5, -2], 3)).toBe('🙂')
    expect(moodOf([-2, -2, -2, 5], -1)).toBe('😕')
    expect(moodOf([-2, -2], -4)).toBe('😣')
  })
  it('keeps the last six', () => {
    expect(pushRecent([1, 2, 3, 4, 5, 6], 7)).toEqual([2, 3, 4, 5, 6, 7])
  })
})
