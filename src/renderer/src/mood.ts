const WINDOW = 6

export function pushRecent(recent: number[], delta: number): number[] {
  return [...recent, delta].slice(-WINDOW)
}

export function moodOf(recent: number[], score: number): string | null {
  if (recent.length === 0) return null
  const good = recent.filter((d) => d > 0).length / recent.length
  if (recent.length >= 4 && good === 1) return '🔥'
  if (good >= 0.75) return '😄'
  if (good >= 0.5) return '🙂'
  if (good >= 0.25) return '😕'
  return score < 0 ? '😣' : '😟'
}
