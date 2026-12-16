export const MAX_TIMES = 4
export const DEFAULT_TIMES = ['19:00']
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

export interface Slot {
  time: string
  at: number
  share: number
}

export function cleanTimes(times: readonly string[]): string[] {
  return [...new Set(times.filter((x) => TIME_RE.test(x)))].sort().slice(0, MAX_TIMES)
}

export function atTime(day: Date, time: string): number {
  const [h, m] = time.split(':').map(Number)
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m).getTime()
}

export function slots(now: Date, times: readonly string[], left: number): Slot[] {
  const next = cleanTimes(times)
    .map((time) => ({ time, at: atTime(now, time) }))
    .filter((s) => s.at > now.getTime())
  if (left <= 0 || !next.length) return []
  const share = Math.ceil(left / next.length)
  return next.map((s) => ({ ...s, share }))
}

export function lastPassed(now: Date, times: readonly string[]): string | null {
  const past = cleanTimes(times).filter((time) => atTime(now, time) <= now.getTime())
  return past.at(-1) ?? null
}
