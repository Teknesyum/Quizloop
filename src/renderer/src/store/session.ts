import { pushRecent } from '../mood'
import { flushSync } from 'react-dom'
import { create } from 'zustand'
import { useApp } from './app'
import type {
  AnswerResult,
  GradeResult,
  QuestionView,
  SelfAssess,
  SessionSummary
} from '@shared/ipc'
import type { ChoiceKey } from '@shared/schema/question'

export type Phase =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'empty' }
  | { phase: 'failed'; message: string }
  | { phase: 'stem'; q: QuestionView; known: boolean }
  | {
      phase: 'choices'
      q: QuestionView
      known: boolean
      wrong: Partial<Record<ChoiceKey, string>>
      last?: ChoiceKey
    }
  | {
      phase: 'solved'
      q: QuestionView
      known: boolean
      wrong: Partial<Record<ChoiceKey, string>>
      result: AnswerResult
    }
  | { phase: 'graded'; q: QuestionView; grade: GradeResult }
  | { phase: 'summary'; summary: SessionSummary }

interface SessionState extends Record<string, unknown> {
  sessionId: string | null
  moduleId: string | null
  total: number
  score: number
  recent: number[]
  state: Phase
  shownAt: number
  flagged: boolean
  hyper: boolean
  start(
    moduleId: string,
    chapter?: string | null,
    partial?: boolean,
    hyper?: boolean
  ): Promise<void>
  known(): Promise<void>
  reveal(): Promise<void>
  pick(key: ChoiceKey): Promise<void>
  grade(self: SelfAssess): Promise<void>
  next(): void
  flag(note?: string): Promise<void>
  end(): Promise<void>
  reset(): void
}

function swap(run: () => void): void {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (still || !('startViewTransition' in document)) return run()
  document.startViewTransition(() => flushSync(run))
}

function show(q: QuestionView | null): Phase {
  return q ? { phase: 'stem', q, known: false } : { phase: 'empty' }
}

function messageOf(e: unknown): string {
  const raw = e instanceof Error ? e.message : String(e)
  return raw.replace(/^Error invoking remote method '[^']*':\s*/, '')
}

let busy = false

async function once(job: () => Promise<void>): Promise<void> {
  if (busy) return
  busy = true
  try {
    await job()
  } catch (e) {
    useApp.getState().toast('danger', messageOf(e))
  } finally {
    busy = false
  }
}

export const useSession = create<SessionState>((set, get) => {
  const land = async (q: QuestionView | null): Promise<Phase> => {
    const { hyper, sessionId } = get()
    if (!q || !hyper || !sessionId) return show(q)
    const result = await window.quizloop.session.solve(sessionId)
    return { phase: 'solved', q, known: false, wrong: {}, result }
  }

  const gradeNow = async (self: SelfAssess): Promise<void> => {
    const { state, sessionId, shownAt } = get()
    if (state.phase !== 'solved' || !sessionId) return
    const g = await window.quizloop.session.grade(sessionId, self, performance.now() - shownAt)
    if (g.next) {
      const next = await land(g.next)
      swap(() =>
        set((s) => ({
          score: s.score + g.scoreDelta,
          recent: pushRecent(s.recent, g.scoreDelta),
          state: next,
          shownAt: performance.now(),
          flagged: false
        }))
      )
      return
    }
    set((s) => ({
      score: s.score + g.scoreDelta,
      recent: pushRecent(s.recent, g.scoreDelta),
      state: { phase: 'graded', q: state.q, grade: g },
      flagged: false
    }))
  }

  return {
    sessionId: null,
    moduleId: null,
    total: 0,
    score: 0,
    recent: [],
    state: { phase: 'idle' },
    shownAt: 0,
    flagged: false,
    hyper: false,
    start: async (moduleId, chapter, partial, hyper) => {
      set({
        state: { phase: 'loading' },
        moduleId,
        score: 0,
        recent: [],
        flagged: false,
        hyper: hyper ?? false
      })
      try {
        const r = await window.quizloop.session.start(moduleId, chapter ?? null, partial ?? false)
        set({ sessionId: r.sessionId, total: r.total })
        set({ state: await land(r.first), shownAt: performance.now() })
      } catch (e) {
        set({ state: { phase: 'failed', message: messageOf(e) } })
      }
    },
    known: () =>
      once(async () => {
        const { state, sessionId } = get()
        if (state.phase !== 'stem' || !sessionId) return
        await window.quizloop.session.known(sessionId)
        const r = await window.quizloop.session.reveal(sessionId)
        if (r) {
          set({ state: { phase: 'solved', q: state.q, known: true, wrong: {}, result: r } })
          return
        }
        set({ state: { phase: 'choices', q: state.q, known: true, wrong: {} } })
      }),
    reveal: () =>
      once(async () => {
        const { state, sessionId } = get()
        if (state.phase !== 'stem' || !sessionId) return
        const r = await window.quizloop.session.reveal(sessionId)
        if (r) {
          set({ state: { phase: 'solved', q: state.q, known: state.known, wrong: {}, result: r } })
          return
        }
        set({ state: { phase: 'choices', q: state.q, known: state.known, wrong: {} } })
      }),
    pick: (key) =>
      once(async () => {
        const { state, sessionId } = get()
        if (!sessionId) return
        if (state.phase !== 'choices') return
        if (state.phase === 'choices' && state.wrong[key]) return
        const wrong = state.phase === 'choices' ? state.wrong : {}
        const r = await window.quizloop.session.answer(sessionId, key)
        if (r.correct) {
          const knew = state.known && r.wrongPicks === 0
          set({
            state: {
              phase: 'solved',
              q: state.q,
              known: knew,
              wrong,
              result: r
            }
          })
          if (!knew) return
          await new Promise((done) => window.setTimeout(done, 900))
          await gradeNow(3)
        } else {
          set({
            state: {
              phase: 'choices',
              q: state.q,
              known: false,
              wrong: { ...wrong, [key]: r.explanation ?? '' },
              last: key
            }
          })
        }
      }),
    grade: (self) => once(() => gradeNow(self)),
    next: () => {
      const { state } = get()
      if (state.phase !== 'graded') return
      const next = state.grade.next
      if (!next) {
        void get().end()
        return
      }
      void land(next).then((p) => swap(() => set({ state: p, shownAt: performance.now() })))
    },
    flag: async (note?: string) => {
      const { sessionId, state, flagged } = get()
      if (flagged || !sessionId || !('q' in state)) return
      set({ flagged: true })
      try {
        await window.quizloop.session.flag(sessionId, note)
      } catch (e) {
        set({ flagged: false })
        throw e
      }
    },
    end: () =>
      once(async () => {
        const { sessionId } = get()
        if (!sessionId) return
        const summary = await window.quizloop.session.end(sessionId)
        set({ sessionId: null, state: { phase: 'summary', summary } })
      }),
    reset: () =>
      set({
        sessionId: null,
        moduleId: null,
        total: 0,
        score: 0,
        recent: [],
        state: { phase: 'idle' },
        flagged: false
      })
  }
})
