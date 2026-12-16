import { create } from 'zustand'
import type { IntegrityReport, ModuleSummary, Settings } from '@shared/ipc'

export type Route =
  | { name: 'library' }
  | { name: 'goals' }
  | { name: 'stats' }
  | { name: 'settings' }
  | { name: 'catalogs' }
  | { name: 'history' }
  | { name: 'chapters'; moduleId: string }
  | {
      name: 'session'
      moduleId: string
      chapter?: string | null
      partial?: boolean
      hyper?: boolean
    }
  | { name: 'bank'; moduleId: string; filter?: 'all' | 'flagged' }

export type ToastKind = 'success' | 'warning' | 'danger'

export interface ToastAction {
  label: string
  run(): void
}

export interface Toast {
  id: number
  kind: ToastKind
  text: string
  life?: number
  leaving?: boolean
  action?: ToastAction
}

interface AppState {
  route: Route
  modules: ModuleSummary[] | null
  settings: Settings | null
  info: { version: string; platform: string; integrity: IntegrityReport } | null
  toasts: Toast[]
  help: boolean
  news: boolean
  contact: boolean
  fresh: number
  showHelp(open: boolean): void
  showNews(open: boolean): void
  showContact(open: boolean): void
  go(route: Route): void
  loadModules(): Promise<void>
  loadSettings(): Promise<void>
  saveSettings(patch: Partial<Settings>): Promise<void>
  loadInfo(): Promise<void>
  toast(kind: ToastKind, text: string, life?: number, action?: ToastAction): void
  dismiss(id: number): void
}

let seq = 0
const TOAST_MAX = 3
const TOAST_LIFE = 6000
const TOAST_LEAVE = 160

export const useApp = create<AppState>((set) => ({
  route: { name: 'library' },
  modules: null,
  settings: null,
  info: null,
  toasts: [],
  help: false,
  news: false,
  contact: false,
  fresh: 0,
  showHelp: (open) => set({ help: open }),
  showNews: (open) => set({ news: open }),
  showContact: (open) => set({ contact: open }),
  go: (route) => set((s) => ({ route, toasts: s.toasts.filter((t) => t.kind === 'danger') })),
  loadModules: async () => set({ modules: await window.quizloop.module.list() }),
  loadSettings: async () => set({ settings: await window.quizloop.settings.get() }),
  saveSettings: async (patch) => set({ settings: await window.quizloop.settings.set(patch) }),
  loadInfo: async () => set({ info: await window.quizloop.app.info() }),
  toast: (kind, text, life, action) => {
    const id = ++seq
    const t: Toast = {
      id,
      kind,
      text,
      action,
      life: kind === 'danger' ? undefined : (life ?? TOAST_LIFE)
    }
    set((s) => ({ toasts: [...s.toasts, t].slice(-TOAST_MAX) }))
  },
  dismiss: (id) => {
    set((s) => ({ toasts: s.toasts.map((t) => (t.id === id ? { ...t, leaving: true } : t)) }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), TOAST_LEAVE)
  }
}))
