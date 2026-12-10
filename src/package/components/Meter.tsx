import { cx } from './cx'
import type { MeterVariant, StatTone } from './variants'

export type MeterProps = {
  label: string
  value: number
  max?: number
  variant?: MeterVariant
  /** Spoken value. Defaults to "N of max". */
  valueText?: string
  className?: string
}

export function Meter({
  label,
  value,
  max = 100,
  variant = 'neutral',
  valueText,
  className,
}: MeterProps) {
  const safeMax = max > 0 ? max : 1
  const clamped = Math.min(safeMax, Math.max(0, value))
  const pct = (clamped / safeMax) * 100
  return (
    <div
      className={cx('pg', 'pg-meter', `pg-meter--${variant}`, className)}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={clamped}
      aria-valuetext={valueText ?? `${clamped} of ${safeMax}`}
    >
      <span className="pg-meter__row">
        <span className="pg-meter__label">{label}</span>
        <span className="pg-meter__value">{valueText ?? `${Math.round(pct)}%`}</span>
      </span>
      <span className="pg-meter__track" aria-hidden="true">
        <span className="pg-meter__fill" style={{ width: `${pct}%` }} />
      </span>
    </div>
  )
}

export type StatProps = {
  label: string
  value: string
  hint?: string
  tone?: StatTone
  className?: string
}

export function Stat({ label, value, hint, tone = 'neutral', className }: StatProps) {
  return (
    <div className={cx('pg', 'pg-stat', `pg-stat--${tone}`, className)}>
      <span className="pg-stat__label">{label}</span>
      <strong className="pg-stat__value">{value}</strong>
      {hint ? <span className="pg-stat__hint">{hint}</span> : null}
    </div>
  )
}
