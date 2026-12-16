import { describe, expect, it } from 'vitest'
import { cleanTimes, lastPassed, slots } from './saat'

const at = (h: number, m = 0): Date => new Date(2026, 11, 15, h, m)

describe('cleanTimes', () => {
  it('drops invalid and repeated times, sorts and caps at four', () => {
    expect(
      cleanTimes(['21:00', '08:30', '25:00', '8:00', '08:30', '12:00', '13:00', '14:00'])
    ).toEqual(['08:30', '12:00', '13:00', '14:00'])
  })
})

describe('slots', () => {
  it('splits what is left over the times still ahead today', () => {
    const s = slots(at(10), ['09:00', '12:00', '18:00'], 25)
    expect(s.map((x) => x.time)).toEqual(['12:00', '18:00'])
    expect(s.every((x) => x.share === 13)).toBe(true)
    expect(s[0]?.at).toBe(at(12).getTime())
  })

  it('plans nothing once the goal is met or the times have passed', () => {
    expect(slots(at(10), ['12:00'], 0)).toEqual([])
    expect(slots(at(20), ['12:00', '18:00'], 5)).toEqual([])
  })
})

describe('lastPassed', () => {
  it('returns the latest time already reached today', () => {
    expect(lastPassed(at(13, 5), ['09:00', '13:00', '18:00'])).toBe('13:00')
    expect(lastPassed(at(8), ['09:00'])).toBeNull()
  })
})
