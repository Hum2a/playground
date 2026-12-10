import type { ReactNode } from 'react'
import { cx } from './cx'
import { PixelVeil } from './PixelVeil'
import { prefersReducedMotion, usePlaygroundReducedMotion } from './reducedMotion'

export type ChipProps = {
  children: ReactNode
  selected?: boolean
  onClick?: () => void
  className?: string
}

export function Chip({ children, selected = false, onClick, className }: ChipProps) {
  const classNames = cx('pg', 'pg-chip', selected && 'pg-chip--on', className)
  if (!onClick) return <span className={classNames}>{children}</span>
  return (
    <button type="button" className={classNames} aria-pressed={selected} onClick={onClick}>
      {children}
    </button>
  )
}

export type KbdProps = { children: ReactNode; className?: string }

export function Kbd({ children, className }: KbdProps) {
  return <kbd className={cx('pg', 'pg-kbd', className)}>{children}</kbd>
}

export type SpinnerProps = { label?: string; className?: string }

export function Spinner({ label = 'Loading', className }: SpinnerProps) {
  return (
    <span className={cx('pg', 'pg-spinner', className)} role="status">
      <span className="pg-spinner__mark" aria-hidden="true" />
      <span className="pg-spinner__text">{label}</span>
    </span>
  )
}

export type CountdownProps = {
  label: string
  value: string
  hint?: string
  className?: string
}

export function Countdown({ label, value, hint, className }: CountdownProps) {
  return (
    <div className={cx('pg', 'pg-countdown', className)} role="group" aria-label={label}>
      <span className="pg-countdown__label">{label}</span>
      <span key={value} className="pg-countdown__value">{value}</span>
      {hint ? <span className="pg-countdown__hint">{hint}</span> : null}
    </div>
  )
}

export type LockPlateProps = {
  title: string
  detail?: string
  locked?: boolean
  className?: string
}

export function LockPlate({ title, detail, locked = true, className }: LockPlateProps) {
  const forcedReduced = usePlaygroundReducedMotion()
  const state = locked ? 'Locked' : 'Open'
  return (
    <div className={cx('pg', 'pg-lock', locked && 'pg-lock--locked', className)} role="group" aria-label={`${title}, ${state}`}>
      <span className="pg-lock__state">{state}</span>
      <p className="pg-lock__title">{title}</p>
      {detail ? <p className="pg-lock__detail">{detail}</p> : null}
      <PixelVeil
        triggerKey={locked ? 'locked' : 'open'}
        reducedMotion={prefersReducedMotion(forcedReduced)}
        className={locked ? 'pg-pixel-veil--locked' : 'pg-pixel-veil--open'}
      />
    </div>
  )
}

export type PortraitProps = {
  name: string
  caption?: string
  src?: string
  className?: string
}

export function Portrait({ name, caption, src, className }: PortraitProps) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
  return (
    <figure className={cx('pg', 'pg-portrait', className)}>
      <span className="pg-portrait__frame" aria-hidden="true">
        {src ? (
          <img className="pg-portrait__img" src={src} alt="" />
        ) : (
          <span className="pg-portrait__fallback">{letters}</span>
        )}
      </span>
      <figcaption className="pg-portrait__caption">
        <span className="pg-portrait__name">{name}</span>
        {caption ? <span className="pg-portrait__detail">{caption}</span> : null}
      </figcaption>
    </figure>
  )
}

export type TrayProps = {
  title: string
  open?: boolean
  action?: ReactNode
  className?: string
  children: ReactNode
}

export function Tray({ title, open = true, action, className, children }: TrayProps) {
  if (!open) return null
  return (
    <aside className={cx('pg', 'pg-tray', className)} aria-label={title}>
      <div className="pg-tray__head">
        <p className="pg-tray__title">{title}</p>
        {action}
      </div>
      <div className="pg-tray__body">{children}</div>
    </aside>
  )
}
