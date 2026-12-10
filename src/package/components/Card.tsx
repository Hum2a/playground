import type { ReactNode } from 'react'
import { cx } from './cx'
import { useCrosshair } from './useCrosshair'
import type { BadgeTone, CardVariant } from './variants'

export type CardProps = {
  title?: string
  eyebrow?: string
  action?: ReactNode
  variant?: CardVariant
  className?: string
  children: ReactNode
}

export function Card({
  title,
  eyebrow,
  action,
  variant = 'panel',
  className,
  children,
}: CardProps) {
  const crosshair = useCrosshair<HTMLElement>(variant !== 'inset')
  return (
    <article
      className={cx('pg', 'pg-card', `pg-card--${variant}`, className)}
      style={crosshair.style}
      onPointerMove={crosshair.onPointerMove}
      onPointerLeave={crosshair.onPointerLeave}
    >
      {title || eyebrow || action ? (
        <header className="pg-card__head">
          <div>
            {eyebrow ? <p className="pg-card__eyebrow">{eyebrow}</p> : null}
            {title ? <h2 className="pg-card__title">{title}</h2> : null}
          </div>
          {action}
        </header>
      ) : null}
      <div className="pg-card__body">{children}</div>
      {variant !== 'inset' ? (
        <span
          className="pg-crosshair"
          data-active={crosshair.active ? 'true' : undefined}
          aria-hidden="true"
        />
      ) : null}
    </article>
  )
}

export type BadgeProps = {
  tone?: BadgeTone
  className?: string
  children: ReactNode
}

export function Badge({ tone = 'neutral', className, children }: BadgeProps) {
  return <span className={cx('pg', 'pg-badge', `pg-badge--${tone}`, className)}>{children}</span>
}
