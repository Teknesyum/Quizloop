import type { ModuleSummary, Reminder } from '@shared/ipc'
import { atTime, cleanTimes, DEFAULT_TIMES, lastPassed, slots } from '@shared/saat'
import { t } from './i18n'
import { useApp } from './store/app'

const KEY = 'ql-goal-remind'
const DAY_MS = 86_400_000
const TEST_ID = 3
const TODAY_ID = 10
const NEXT_ID = 20

let tap: ((moduleId: string | null) => void) | null = null

export function canNotify(): boolean {
  return Boolean(window.quizloop.notify) || typeof Notification !== 'undefined'
}

export async function askNotify(): Promise<boolean> {
  const native = window.quizloop.notify
  if (native) return native.ask()
  if (typeof Notification === 'undefined') return false
  if (Notification.permission === 'granted') return true
  return (await Notification.requestPermission()) === 'granted'
}

export function forget(): void {
  void window.quizloop.notify?.plan([])
}

export function goalTimes(): string[] {
  const saved = useApp.getState().settings?.goalTimes
  return cleanTimes(saved?.length ? saved : DEFAULT_TIMES)
}

export function onRemindTap(cb: (moduleId: string | null) => void): () => void {
  tap = cb
  const off = window.quizloop.notify?.onTap(cb)
  return () => {
    tap = null
    off?.()
  }
}

function show(body: string, moduleId: string | null): void {
  const title = t('goals.notifyTitle')
  try {
    const n = new Notification(title, { body })
    n.onclick = () => {
      window.focus()
      tap?.(moduleId)
      n.close()
    }
  } catch {
    navigator.serviceWorker?.ready.then((r) => r.showNotification(title, { body })).catch(() => {})
  }
}

function seen(mark: string): boolean {
  try {
    return localStorage.getItem(KEY) === mark
  } catch {
    return false
  }
}

function keep(mark: string): void {
  try {
    localStorage.setItem(KEY, mark)
  } catch {
    return
  }
}

export function remind(modules: ModuleSummary[], now = false): void {
  const open = modules.filter((m) => m.goal && m.retiredToday < m.goal.daily)
  const done = modules.reduce((n, m) => n + (m.goal ? m.retiredToday : 0), 0)
  const daily = modules.reduce((n, m) => n + (m.goal?.daily ?? 0), 0)
  const left = open.reduce((n, m) => n + (m.goal ? m.goal.daily - m.retiredToday : 0), 0)
  const target = open[0]?.id ?? null
  const times = goalTimes()
  const title = t('goals.notifyTitle')
  const at = new Date()
  const ahead = slots(at, times, left)
  const native = window.quizloop.notify
  if (native) {
    const items: Reminder[] = []
    const moduleId = target ?? undefined
    if (now)
      items.push({
        id: TEST_ID,
        at: at.getTime() + 2000,
        title,
        body: t('goals.notifyBody', { done, daily }),
        moduleId
      })
    ahead.forEach((s, i) =>
      items.push({
        id: TODAY_ID + i,
        at: s.at,
        title,
        body: t('goals.notifySlot', { share: s.share, done, daily }),
        moduleId
      })
    )
    if (daily > 0) {
      const next = new Date(at.getTime() + DAY_MS)
      const share = Math.ceil(daily / times.length)
      const first = modules.find((m) => m.goal)?.id
      times.forEach((time, i) =>
        items.push({
          id: NEXT_ID + i,
          at: atTime(next, time),
          title,
          body: t('goals.notifyNext', { share, daily }),
          moduleId: first
        })
      )
    }
    void native.plan(items)
    return
  }
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
  if (now) {
    show(t('goals.notifyBody', { done, daily }), target)
    return
  }
  const slot = lastPassed(at, times)
  if (!open.length || !slot) return
  const mark = `${at.toDateString()} ${slot}`
  if (seen(mark)) return
  keep(mark)
  show(t('goals.notifySlot', { share: Math.ceil(left / (ahead.length + 1)), done, daily }), target)
}
