import type { ReactNode } from 'react'
import { cx } from './cx'
import type { NoticeTone, ResultTone } from './variants'

const noticeLabel: Record<NoticeTone, string> = {
  note: 'Note',
  caution: 'Caution',
  danger: 'Danger',
}

export type NoticeProps = {
  tone?: NoticeTone
  className?: string
  children: ReactNode
}

export function Notice({ tone = 'note', className, children }: NoticeProps) {
  return (
    <div
      className={cx('pg', 'pg-notice', `pg-notice--${tone}`, className)}
      role={tone === 'danger' ? 'alert' : 'status'}
    >
      <span className="pg-notice__kicker">{noticeLabel[tone]}</span>
      <div className="pg-notice__body">{children}</div>
    </div>
  )
}

const resultLabel: Record<ResultTone, string> = {
  victory: 'Victory',
  defeat: 'Defeat',
  draw: 'Draw',
}

export type ResultBannerProps = {
  tone?: ResultTone
  kicker?: string
  title: string
  detail?: string
  className?: string
}

export function ResultBanner({
  tone = 'victory',
  kicker,
  title,
  detail,
  className,
}: ResultBannerProps) {
  return (
    <section className={cx('pg', 'pg-result', `pg-result--${tone}`, className)} aria-label={title}>
      <p className="pg-result__kicker">
        {resultLabel[tone]}
        {kicker ? <span className="pg-result__kicker-extra"> {kicker}</span> : null}
      </p>
      <p className="pg-result__title">{title}</p>
      {detail ? <p className="pg-result__detail">{detail}</p> : null}
    </section>
  )
}
