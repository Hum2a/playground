import type { ReactNode } from 'react'
import { cx } from './cx'

export type DialogueProps = {
  speaker?: string
  action?: ReactNode
  className?: string
  children: ReactNode
}

export function Dialogue({ speaker, action, className, children }: DialogueProps) {
  const name = speaker ? `${speaker} says` : 'Dialogue'
  return (
    <section className={cx('pg', 'pg-dialogue', className)} aria-label={name}>
      {speaker ? <p className="pg-dialogue__speaker">{speaker}</p> : null}
      <div className="pg-dialogue__body">{children}</div>
      {action != null && action !== false ? <div className="pg-dialogue__action">{action}</div> : null}
    </section>
  )
}
