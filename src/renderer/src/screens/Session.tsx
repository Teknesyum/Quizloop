import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { tinykeys } from 'tinykeys'
import type { QuestionView, SelfAssess, SourceBook } from '@shared/ipc'
import type { ChoiceKey } from '@shared/schema/question'
import { bookLabel } from '@renderer/components/bookLabel'
import { BookViewer } from '@renderer/components/BookViewer'
import { ChapterPick } from '@renderer/components/ChapterPick'
import { StarRating } from '@renderer/components/StarRating'
import { FlagDialog } from '@renderer/components/FlagDialog'
import { useTargetWarmup, viewPdfPage } from '@renderer/components/bookdoc'
import { Solution } from '@renderer/components/Solution'
import { Tell } from '@renderer/components/Tell'
import { pushBack } from '@renderer/back'
import { Markdown } from '@renderer/components/Markdown'
import { Skeleton } from '@renderer/components/Skeleton'
import { StemMedia } from '@renderer/components/StemMedia'
import { ChoiceImage } from '@renderer/components/BookFigure'
import { altFor, markBoxes, plainText } from '@renderer/components/media'
import { useTyper } from '@renderer/hooks/useTyper'
import { lang, t, type Key } from '@renderer/i18n'
import { kaynakGoster, kitapta, kodGoster } from '@renderer/kaynak'
import { KEYS } from '@renderer/keys'
import { useApp } from '@renderer/store/app'
import { useSession } from '@renderer/store/session'
import { moodOf } from '@renderer/mood'
import { Summary } from './Summary'

function mark(md: string, term: string, wrap: string): string {
  const at = md.indexOf(term)
  if (at === -1) return md
  if (md.slice(Math.max(0, at - 2), at).includes('*')) return md
  return md.slice(0, at) + wrap + term + wrap + md.slice(at + term.length)
}

function emphasize(md: string, vurgu: string[]): string {
  let out = md
  vurgu.forEach((term, i) => {
    out = mark(out, term, i % 2 === 0 ? '**' : '*')
  })
  return out
}

function splitAsk(md: string): { body: string; ask: string } {
  const m = md.match(/(?:^|(?<=[.!?]\s))([^.!?]*\?)\s*$/)
  const body = m && m.index !== undefined ? md.slice(0, m.index).trim() : ''
  if (body) return { body, ask: (m?.[1] ?? '').trim() }
  const cut = md.lastIndexOf('\n\n')
  if (cut > 0 && /\?\s*$/.test(md.slice(cut)))
    return { body: md.slice(0, cut).trim(), ask: md.slice(cut).trim() }
  return { body: md, ask: '' }
}

function Stem({
  q,
  speed
}: {
  q: QuestionView
  speed: 'slow' | 'normal' | 'fast' | 'off'
}): React.JSX.Element {
  const full = useMemo(() => {
    const { body, ask } = splitAsk(q.stem.md)
    return { body: emphasize(body, q.vurgu), ask: emphasize(ask, q.vurgu) }
  }, [q.questionId])
  const box = useRef<HTMLDivElement | null>(null)
  const { done, skip } = useTyper(box, speed)
  return (
    <div ref={box} className={`ql-stem ${done ? '' : 'ql-typing'}`} onClick={skip}>
      <Markdown md={full.body} assetBase={q.assetBase} className="tk-prose ql-stem-text" />
      {full.ask && (
        <Markdown md={full.ask} assetBase={q.assetBase} className="tk-prose ql-stem-ask" />
      )}
    </div>
  )
}

function whenLabel(iso: string): string {
  const d = new Date(iso)
  const diff = d.getTime() - Date.now()
  if (diff < 3600000) return d.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit' })
  return d.toLocaleDateString(lang, { day: '2-digit', month: 'short' })
}

export function Session({
  moduleId,
  chapter,
  partial,
  hyper
}: {
  moduleId: string
  chapter: string | null
  partial: boolean
  hyper: boolean
}): React.JSX.Element {
  const s = useSession()
  const settings = useApp((x) => x.settings)
  const go = useApp((x) => x.go)
  const toast = useApp((x) => x.toast)
  const loadModules = useApp((x) => x.loadModules)
  const saveSettings = useApp((x) => x.saveSettings)
  const [book, setBook] = useState<SourceBook | null>(null)
  const [whyOpen, setWhyOpen] = useState<{ at: string; keys: ChoiceKey[] }>({ at: '', keys: [] })
  const [telling, setTelling] = useState<string | null>(null)
  const [peek, setPeek] = useState<string | null>(null)
  const [flagging, setFlagging] = useState(false)
  const [picking, setPicking] = useState(false)
  const [starsFor, setStarsFor] = useState<{ id: string; n: number | null } | null>(null)
  const solvedRef = useRef<HTMLDivElement | null>(null)
  const speed = settings?.typerSpeed ?? 'normal'
  const bookAuto = settings?.bookAuto === true
  const autoChoices = settings?.autoChoices === true
  const state = s.state
  const startMarking = s.reveal
  const markingStem =
    state.phase === 'stem' && state.q.kind === 'isaretleme'
      ? `${state.q.questionId}:${state.q.index}`
      : null
  const choiceStem =
    autoChoices && state.phase === 'stem' && state.q.kind === 'coktan-secmeli'
      ? `${state.q.questionId}:${state.q.index}`
      : null

  useEffect(() => {
    if (markingStem) void startMarking()
  }, [markingStem, startMarking])

  useEffect(() => {
    if (choiceStem) void startMarking()
  }, [choiceStem, startMarking])

  const toggleBook = useCallback(
    (at: string): void => {
      if (bookAuto) {
        setPeek(null)
        void saveSettings({ bookAuto: false })
        return
      }
      setPeek((p) => (p === at ? null : at))
    },
    [bookAuto, saveSettings]
  )

  useEffect(() => {
    s.start(moduleId, chapter, partial, hyper)
    return () => s.reset()
  }, [moduleId, chapter, partial, hyper])

  useEffect(() => {
    let dead = false
    window.quizloop.source.book(moduleId).then(
      (b) => {
        if (!dead) setBook(b)
      },
      () => {
        if (!dead) setBook(null)
      }
    )
    return () => {
      dead = true
    }
  }, [moduleId])

  const flag = (): void => {
    const now = useSession.getState()
    if (now.flagged || !('q' in now.state)) return
    setFlagging(true)
  }

  const sendFlag = async (note?: string): Promise<void> => {
    try {
      await useSession.getState().flag(note)
    } catch (e) {
      toast('danger', `${t('common.error')}: ${e instanceof Error ? e.message : String(e)}`)
      return
    }
    setFlagging(false)
    toast('success', t(note ? 'flag.faultyDone' : 'flag.saveDone'))
  }

  const finish = useCallback(async (): Promise<void> => {
    await useSession.getState().end()
    await loadModules()
    const after = useSession.getState().state
    if (after.phase === 'summary' && after.summary.seen === 0) go({ name: 'library' })
  }, [loadModules, go])

  useEffect(
    () =>
      pushBack(() => {
        if (flagging) setFlagging(false)
        else if (['summary', 'idle', 'loading', 'empty', 'failed'].includes(state.phase))
          go({ name: 'chapters', moduleId })
        else void finish()
        return true
      }),
    [flagging, state.phase, go, moduleId, finish]
  )

  useEffect(() => {
    if (state.phase !== 'solved') return
    solvedRef.current?.scrollIntoView({ block: 'nearest' })
  }, [state.phase])

  const liveQ = 'q' in state ? state.q : null
  const liveId = liveQ?.questionId ?? null
  const stars = starsFor && starsFor.id === liveId ? starsFor.n : null
  useEffect(() => {
    if (!liveId) return
    let dead = false
    void window.quizloop.stars.get(moduleId, liveId).then((n) => {
      if (!dead) setStarsFor({ id: liveId, n })
    })
    return () => {
      dead = true
    }
  }, [moduleId, liveId])
  useTargetWarmup(book, liveQ ? viewPdfPage(liveQ, book?.sayfaOfseti ?? 0) : null)

  const autoNext =
    state.phase === 'graded' && state.grade.retired && state.grade.next ? state.q.questionId : null

  useEffect(() => {
    if (autoNext === null) return
    const id = window.setTimeout(() => s.next(), 1600)
    return () => window.clearTimeout(id)
  }, [autoNext])

  useEffect(() => {
    if (flagging || state.phase === 'summary') return
    const picks = Object.fromEntries(
      (Object.entries(KEYS.pick) as [ChoiceKey, string][]).map(([k, code]) => [
        code,
        () => s.pick(k)
      ])
    )
    return tinykeys(window, {
      [KEYS.reveal]: (e) => {
        e.preventDefault()
        if (state.phase === 'stem') s.reveal()
        else if (state.phase === 'graded') s.next()
        else if (hyper && state.phase === 'solved') s.grade(3)
      },
      [KEYS.next]: (e) => {
        if (e.target instanceof Element && e.target.closest('button')) return
        if (state.phase === 'graded') s.next()
      },
      [KEYS.known]: () => {
        if (state.phase === 'stem') s.known()
        else if (state.phase === 'choices') s.pick('B')
      },
      ...Object.fromEntries(
        Object.entries(picks)
          .filter(([code]) => code !== KEYS.known)
          .map(([code, run]) => [
            code,
            () => {
              if (state.phase === 'choices') run()
            }
          ])
      ),
      [KEYS.grade[1]]: () => {
        if (state.phase === 'solved') s.grade(1)
      },
      [KEYS.grade[3]]: () => {
        if (state.phase === 'solved') s.grade(3)
      },
      [KEYS.flag]: () => flag(),
      KeyK: () => {
        if (book?.available && 'q' in state) toggleBook(`${state.q.questionId}:${state.q.index}`)
      },
      [KEYS.end]: () => void finish()
    })
  }, [state, flagging, book, toggleBook, hyper])

  if (state.phase === 'summary') {
    return (
      <Summary
        summary={state.summary}
        onBack={() => go({ name: 'chapters', moduleId })}
        onAgain={() => s.start(moduleId, chapter, partial, hyper)}
      />
    )
  }

  if (state.phase === 'idle' || state.phase === 'loading') {
    return (
      <section className="ql-screen ql-session">
        <div className="tk-panel ql-question">
          <Skeleton lines={5} />
        </div>
      </section>
    )
  }

  if (state.phase === 'failed') {
    return (
      <section className="ql-screen ql-session">
        <div className="tk-panel ql-empty ql-transition-in">
          <h3 className="tk-h3">{t('session.failed.title')}</h3>
          <p className="tk-prose">{t('session.failed.body')}</p>
          <p className="tk-prose ql-failed-detail">{state.message}</p>
          <div className="ql-failed-actions">
            <button
              type="button"
              className="tk-btn tk-btn-primary"
              onClick={() => s.start(moduleId, chapter, partial, hyper)}
            >
              {t('session.failed.retry')}
            </button>
            <button
              type="button"
              className="tk-btn"
              onClick={() => go({ name: 'chapters', moduleId })}
            >
              {t('summary.back')}
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (state.phase === 'empty') {
    return (
      <section className="ql-screen ql-session">
        <div className="tk-panel ql-empty ql-transition-in">
          <h3 className="tk-h3">{t('session.empty.title')}</h3>
          <p className="tk-prose">{t('session.empty.body')}</p>
          <button type="button" className="tk-btn tk-btn-primary" onClick={finish}>
            {t('summary.back')}
          </button>
        </div>
      </section>
    )
  }

  const q = state.q
  const wrong = state.phase === 'choices' || state.phase === 'solved' ? state.wrong : {}
  const solved = state.phase === 'solved' ? state.result : null
  const firstTry = Object.keys(wrong).length === 0
  const graded = state.phase === 'graded' ? state.grade : null
  const showChoices = state.phase !== 'stem'
  const open = q.kind === 'acik-uclu'
  const marking = q.kind === 'isaretleme'
  const marks = marking
    ? markBoxes(q.choices, {
        wrong,
        correct: solved?.correctKey,
        open: Boolean(solved) || Boolean(graded),
        live: state.phase === 'choices'
      })
    : undefined
  const hints: [string, Key][] =
    state.phase === 'stem'
      ? [
          [t('session.key.space'), open ? 'session.hint.answer' : 'session.hint.reveal'],
          ['B', open ? 'session.hint.knownOpen' : 'session.hint.known'],
          ['F', 'session.hint.flag'],
          ['Esc', 'session.hint.end']
        ]
      : state.phase === 'choices'
        ? [
            ['A–E', 'session.hint.pick'],
            ['F', 'session.hint.flag'],
            ['Esc', 'session.hint.end']
          ]
        : state.phase === 'solved'
          ? [
              ['1 3', hyper ? 'session.hint.hyper' : 'session.hint.grade'],
              ['F', 'session.hint.flag'],
              ['Esc', 'session.hint.end']
            ]
          : [
              ['↵', 'session.hint.next'],
              ['Ctrl + / −', 'session.hint.zoom'],
              ['Esc', 'session.hint.end']
            ]
  const known = 'known' in state && state.known
  const shareQuestion = async (): Promise<void> => {
    const lines = [plainText(q.stem.md)]
    for (const c of q.choices) lines.push(`${c.key}) ${plainText(c.md)}`)
    lines.push('', '— QuizLoop')
    try {
      const r = await window.quizloop.app.share(lines.join('\n'))
      if (r === 'copied') toast('success', t('settings.shareCopied'))
    } catch {
      toast('danger', t('settings.shareFailed'))
    }
  }
  const mood = moodOf(s.recent, s.score)
  const here = `${q.questionId}:${q.index}`
  const others = Object.fromEntries(
    Object.entries(solved?.distractors ?? {}).filter(([k]) => !wrong[k as ChoiceKey])
  ) as Partial<Record<ChoiceKey, string>>
  const hasOthers = Object.keys(others).length > 0
  const whyKeys = whyOpen.at === here ? whyOpen.keys : []
  const why = Object.fromEntries(
    Object.entries(others).filter(([k]) => whyKeys.includes(k as ChoiceKey))
  ) as Partial<Record<ChoiceKey, string>>
  const toggleWhy = (key: ChoiceKey): void =>
    setWhyOpen({
      at: here,
      keys: whyKeys.includes(key) ? whyKeys.filter((k) => k !== key) : [...whyKeys, key]
    })
  const whyHint = hasOthers && whyKeys.length === 0 && (
    <p className="tk-hint ql-why-hint">{t('session.whyTap')}</p>
  )
  const bookShown = bookAuto || peek === here
  const tellButton = (q.anlatim?.length ?? 0) > 0 && (
    <button
      type="button"
      className={`tk-btn tk-btn-ghost ${showChoices ? 'ql-btn-sm' : ''}`}
      aria-expanded={telling === here}
      onClick={() => setTelling(telling === here ? null : here)}
    >
      {t('session.explain')}
    </button>
  )

  return (
    <section className="ql-screen ql-session">
      <header className="ql-session-bar ql-transition-in">
        <div className="ql-session-meta">
          <button
            type="button"
            className="tk-btn tk-btn-ghost ql-btn-sm ql-share-q"
            aria-label={t('session.shareQuestion')}
            title={t('session.shareQuestion')}
            onClick={() => void shareQuestion()}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"
              />
            </svg>
          </button>
          <span className="tk-mono">{t('session.left', { left: q.left })}</span>
          <span className={`tk-label ${open ? 'ql-badge-open' : 'ql-badge-choices'}`}>
            {open
              ? t('session.kindOpen')
              : marking
                ? t('session.kindMark')
                : t('session.kindChoices')}
          </span>
          {q.relearn && (
            <span className="tk-label ql-badge-relearn">{t('session.relearnBadge')}</span>
          )}
          {known && (
            <span className="tk-label ql-badge-known">
              {t(open ? 'session.knownMarkedOpen' : 'session.knownMarked')}
            </span>
          )}
        </div>
        <div className="ql-session-meta">
          <span className="tk-label">{t('session.score')}</span>
          <span key={s.score} className="tk-mono ql-score ql-score-bump">
            {s.score}
          </span>
          {mood && (
            <span
              className="ql-mood"
              role="img"
              aria-label={t('session.mood')}
              title={t('session.mood')}
            >
              {mood}
            </span>
          )}
          <button
            type="button"
            className="tk-btn tk-btn-ghost ql-btn-sm"
            onClick={() => setPicking(true)}
          >
            {t('session.back')}
          </button>
          <button
            type="button"
            className="tk-btn tk-btn-ghost ql-btn-sm"
            onClick={flag}
            disabled={s.flagged}
            title={s.flagged ? t('session.flagged') : t('session.flag')}
          >
            {t('session.flag')}
          </button>
          <button type="button" className="tk-btn tk-btn-ghost ql-btn-sm" onClick={finish}>
            {t('session.end')}
          </button>
        </div>
      </header>

      <article className="tk-panel ql-question" key={`${q.questionId}:${q.index}`}>
        <StemMedia
          stem={q.stem}
          assetBase={q.assetBase}
          book={book}
          marks={marks}
          onMark={state.phase === 'choices' ? (k) => void s.pick(k) : undefined}
        />
        <Stem key={here} q={q} speed={speed} />

        {showChoices && tellButton && <div className="ql-tell">{tellButton}</div>}

        {!showChoices && (
          <div className="ql-actions">
            {tellButton}
            <button type="button" className="tk-btn tk-btn-ghost" onClick={s.known}>
              {t('session.known')}
              <kbd>B</kbd>
            </button>
            <button type="button" className="tk-btn tk-btn-primary" onClick={s.reveal}>
              {open
                ? t('session.showAnswer')
                : marking
                  ? t('session.showMarks')
                  : t('session.showChoices')}
              <kbd>{t('session.key.space')}</kbd>
            </button>
          </div>
        )}

        {telling === here && (
          <div className="ql-tell-body ql-transition-in">
            <span className="tk-label">{t('session.explainTitle')}</span>
            {q.anlatim && q.anlatim.length > 0 && (
              <Tell key={here} blocks={q.anlatim} assetBase={q.assetBase} book={book} />
            )}
          </div>
        )}

        {marking && showChoices && (
          <div className="ql-mark-notes">
            {state.phase === 'choices' && <p className="tk-hint">{t('session.markPrompt')}</p>}
            {q.choices
              .filter((c) => wrong[c.key])
              .map((c) => (
                <p key={c.key} className="tk-error ql-distractor ql-mark-note" role="status">
                  <span aria-hidden="true">✕</span>
                  <span className="tk-mono">{c.key}</span>
                  <span>{wrong[c.key]}</span>
                </p>
              ))}
            {q.choices
              .filter((c) => why[c.key])
              .map((c) => (
                <div
                  key={c.key}
                  className="tk-error ql-distractor ql-mark-note ql-transition-in"
                  role="status"
                >
                  <span aria-hidden="true">✕</span>
                  <span className="tk-mono">{c.key}</span>
                  <Markdown md={why[c.key] ?? ''} assetBase={q.assetBase} className="ql-note-md" />
                </div>
              ))}
            {whyHint}
            {marks?.some((m) => m.open) && (
              <ul className="ql-mark-legend">
                {marks.map((m) => (
                  <li key={m.key} className={`ql-mark-legend-row ql-mark-legend-${m.state}`}>
                    {others[m.key] ? (
                      <button
                        type="button"
                        className="ql-mark-legend-ask"
                        aria-expanded={Boolean(why[m.key])}
                        onClick={() => toggleWhy(m.key)}
                      >
                        <span className="tk-mono ql-mark-legend-key">{m.key}</span>
                        <span>{plainText(m.md)}</span>
                      </button>
                    ) : (
                      <>
                        <span className="tk-mono ql-mark-legend-key">{m.key}</span>
                        <span>{plainText(m.md)}</span>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {!marking && showChoices && q.choices.length > 0 && (
          <ol className="ql-choices">
            {q.choices.map((c, i) => {
              const isWrong = Boolean(wrong[c.key])
              const isCorrect = (solved?.correctKey ?? (graded ? undefined : undefined)) === c.key
              const asks = Boolean(solved) && Boolean(others[c.key])
              const told = Boolean(why[c.key])
              const disabled = !asks && (Boolean(solved) || Boolean(graded) || isWrong)
              return (
                <li
                  key={c.key}
                  className={`ql-choice ${isWrong || told ? 'ql-choice-wrong' : ''} ${isCorrect ? 'ql-choice-right' : ''}`}
                  style={{ '--ql-i': i } as React.CSSProperties}
                >
                  <button
                    type="button"
                    onClick={() => (asks ? toggleWhy(c.key) : s.pick(c.key))}
                    disabled={disabled}
                    aria-expanded={asks ? told : undefined}
                    title={
                      isWrong ? t('session.wrong') : isCorrect ? t('session.correct') : undefined
                    }
                    aria-pressed={isCorrect || isWrong}
                  >
                    <span className="tk-mono ql-choice-key">{c.key})</span>
                    <Markdown md={c.md} assetBase={q.assetBase} className="ql-choice-text" />
                    {(c.imageRef ?? c.bolge) && (
                      <ChoiceImage
                        book={book}
                        assetBase={q.assetBase}
                        imageRef={c.imageRef}
                        bolge={c.bolge}
                        alt={altFor(c.alt, c.md, t('media.choiceAlt', { key: c.key }))}
                      />
                    )}
                  </button>
                  {isWrong && (
                    <p className="tk-error ql-distractor" role="status">
                      <span aria-hidden="true">✕</span>
                      <span>{wrong[c.key]}</span>
                    </p>
                  )}
                  {told && (
                    <div className="tk-error ql-distractor ql-why ql-transition-in" role="status">
                      <span aria-hidden="true">✕</span>
                      <Markdown
                        md={why[c.key] ?? ''}
                        assetBase={q.assetBase}
                        className="ql-note-md"
                      />
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        )}

        {!marking && whyHint}

        {solved && (
          <div className="ql-solved ql-transition-in" ref={solvedRef}>
            {!open && (
              <p
                className={`ql-verdict ${firstTry ? 'ql-verdict-right' : 'ql-verdict-wrong'}`}
                role="status"
              >
                <span aria-hidden="true">{firstTry ? '✔' : '✕'}</span>
                <span>{firstTry ? t('session.verdictRight') : t('session.verdictWrong')}</span>
              </p>
            )}
            {solved.beklenenCevap && (
              <div className="ql-expected">
                <span className="tk-label ql-expected-label">{t('session.expected')}</span>
                <Markdown
                  md={solved.beklenenCevap}
                  assetBase={q.assetBase}
                  className="tk-prose ql-expected-body"
                />
              </div>
            )}
            <h3 className="tk-h3">{t('session.solution')}</h3>
            {solved.solution && (
              <Solution blocks={solved.solution} assetBase={q.assetBase} book={book} />
            )}
            {solved.source && kodGoster(q.tags) && (
              <details key={here} className="ql-source ql-code">
                <summary className="tk-btn tk-btn-ghost ql-btn-sm ql-code-toggle">
                  {t('session.code')}
                </summary>
                {solved.kod ? (
                  <ol className="ql-code-parts">
                    {solved.kod.map((p, i) => (
                      <li key={i} className="ql-code-part">
                        <pre className="ql-code-body">
                          <code>{p.kod}</code>
                        </pre>
                        <Markdown md={p.md} className="tk-prose ql-code-note" />
                      </li>
                    ))}
                  </ol>
                ) : (
                  <pre className="ql-code-body">
                    <code>{solved.source.quote}</code>
                  </pre>
                )}
              </details>
            )}
            {solved.source && kaynakGoster(q.tags) && (
              <blockquote className={`ql-source ${open ? 'ql-source-open' : ''}`}>
                <span className="tk-label ql-source-label">{t('session.source')}</span>
                <p className="ql-source-quote">{solved.source.quote}</p>
                <span className="tk-hint ql-source-line">
                  {kitapta(book, solved.source.file) ? (
                    <>
                      {t('session.sourceFile', { file: solved.source.file })}
                      <span>
                        {t('session.sourcePages', {
                          from: solved.source.pages[0],
                          to: solved.source.pages[1]
                        })}
                      </span>
                    </>
                  ) : (
                    solved.source.file
                  )}
                </span>
                {kitapta(book, solved.source.file) && !bookAuto && (
                  <span className="ql-source-acts">
                    <button
                      type="button"
                      className="tk-btn tk-btn-ghost ql-btn-sm ql-book-open"
                      title={t('settings.bookAutoHelp')}
                      aria-expanded={peek === here}
                      onClick={() => toggleBook(here)}
                    >
                      {bookLabel(solved.source.file)}
                      <kbd>K</kbd>
                    </button>
                  </span>
                )}
              </blockquote>
            )}
            {solved.source &&
              kaynakGoster(q.tags) &&
              book &&
              kitapta(book, solved.source.file) &&
              bookShown && (
                <BookViewer
                  key={`${book.path ?? 'kesit'}:${here}`}
                  book={book}
                  moduleId={moduleId}
                  source={solved.source}
                  assetBase={q.assetBase}
                  onBook={setBook}
                  onClose={() => undefined}
                  inline
                  lead={
                    <button
                      type="button"
                      role="switch"
                      aria-checked={bookAuto}
                      className="ql-switch"
                      title={t('settings.bookAutoHelp')}
                      onClick={() => {
                        setPeek(null)
                        void saveSettings({ bookAuto: !bookAuto })
                      }}
                    >
                      <span className="ql-switch-track" aria-hidden="true">
                        <span className="ql-switch-thumb" />
                      </span>
                      {t('session.bookAuto.switch')}
                      <kbd>K</kbd>
                    </button>
                  }
                />
              )}
            <StarRating
              value={stars}
              onChange={(n) => {
                setStarsFor({ id: q.questionId, n })
                void window.quizloop.stars.set(moduleId, q.questionId, n)
              }}
            />
            <div className="ql-grade">
              <span className="tk-label">
                {t(hyper ? 'session.hyper.title' : 'session.grade.title')}
              </span>
              <div className="ql-grade-row">
                {([1, 3] as SelfAssess[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={`tk-btn tk-btn-ghost ql-grade-btn ql-grade-${g}`}
                    onClick={() => s.grade(g)}
                  >
                    <span className="ql-grade-main">
                      {t(`session.grade.${g}` as Key)}
                      <kbd>{g}</kbd>
                    </span>
                    <span className="ql-grade-hint">{t(`session.grade.hint${g}` as Key)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {graded && (
          <div className="ql-graded ql-transition-in">
            <hr className="tk-divider" />
            <div className="ql-graded-row">
              <span className="tk-mono">
                {t('session.scoreDelta', { delta: graded.scoreDelta })}
              </span>
              <span className="tk-hint">
                {graded.retired
                  ? t('session.retired')
                  : t('session.dueIn', { when: whenLabel(graded.dueAt) })}
              </span>
              <button type="button" className="tk-btn tk-btn-primary" onClick={s.next} autoFocus>
                {autoNext === null
                  ? graded.next
                    ? t('session.next')
                    : t('session.end')
                  : t('session.autoNext')}
                <kbd>↵</kbd>
              </button>
            </div>
          </div>
        )}
      </article>

      <p className="tk-hint ql-keys">
        {hints.map(([k, key]) => (
          <span key={k} className="ql-key">
            <kbd>{k}</kbd>
            <span className="ql-key-label">{t(key)}</span>
          </span>
        ))}
      </p>

      {picking && (
        <ChapterPick
          moduleId={moduleId}
          current={chapter ?? null}
          onClose={() => setPicking(false)}
          onPick={(next) => {
            setPicking(false)
            if (next === (chapter ?? null)) return
            go({ name: 'session', moduleId, chapter: next, hyper })
          }}
        />
      )}
      {flagging && <FlagDialog onPick={sendFlag} onClose={() => setFlagging(false)} />}
    </section>
  )
}
