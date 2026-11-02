import { t } from '@renderer/i18n'

export function StarRating({
  value,
  onChange
}: {
  value: number | null
  onChange(next: number | null): void
}): React.JSX.Element {
  return (
    <div className="ql-stars" role="radiogroup" aria-label={t('stars.label')}>
      <span className="tk-label">{t('stars.label')}</span>
      <div className="ql-stars-row">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={t('stars.n', { n })}
            title={t('stars.n', { n })}
            className={`tk-btn tk-btn-ghost ql-star ${value !== null && n <= value ? 'ql-star-on' : ''}`}
            onClick={() => onChange(value === n ? null : n)}
          >
            <span aria-hidden="true">{value !== null && n <= value ? '★' : '☆'}</span>
          </button>
        ))}
        {value !== null && <span className="tk-mono ql-stars-n">{value}/10</span>}
      </div>
    </div>
  )
}
