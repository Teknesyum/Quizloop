import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { ChapterSummary } from '@shared/ipc'
import { dalBol } from '@shared/dal'
import { useLayer } from '@renderer/hooks/useLayer'
import { Skeleton } from '@renderer/components/Skeleton'
import { t } from '@renderer/i18n'

export function ChapterPick({
  moduleId,
  current,
  onPick,
  onClose
}: {
  moduleId: string
  current: string | null
  onPick(chapter: string | null): void
  onClose(): void
}): React.JSX.Element {
  const id = useId()
  const panel = useRef<HTMLDivElement>(null)
  const [rows, setRows] = useState<ChapterSummary[] | null>(null)
  const close = useCallback((): void => onClose(), [onClose])

  useLayer(panel, close)

  useEffect(() => {
    let live = true
    void window.quizloop.module.chapters(moduleId).then((r) => live && setRows(r))
    return () => {
      live = false
    }
  }, [moduleId])

  useEffect(() => {
    const h = (e: KeyboardEvent): void => {
      if (e.code === 'Escape') close()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [close])

  return (
    <div className="tk-modal-scrim" data-tk-modal="chapters" role="presentation">
      <div
        ref={panel}
        className="tk-panel tk-modal ql-chpick ql-transition-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
      >
        <h2 className="tk-h3" id={id}>
          {t('session.pickTitle')}
        </h2>
        {rows ? (
          <div className="ql-chpick-list">
            <button type="button" className="tk-btn ql-chpick-row" onClick={() => onPick(null)}>
              {t('chapters.all')}
            </button>
            {rows.map((c) => (
              <button
                key={c.chapter || 'none'}
                type="button"
                className="tk-btn ql-chpick-row"
                aria-current={c.chapter === current ? 'true' : undefined}
                onClick={() => onPick(c.chapter)}
              >
                {c.chapter ? dalBol(c.chapter).ad : t('chapters.unsorted')}
              </button>
            ))}
          </div>
        ) : (
          <Skeleton lines={3} />
        )}
        <div className="tk-modal-actions">
          <button type="button" className="tk-btn tk-btn-ghost" onClick={close}>
            {t('common.cancel')}
          </button>
        </div>
      </div>
    </div>
  )
}
