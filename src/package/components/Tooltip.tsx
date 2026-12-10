import { cloneElement, isValidElement, useId } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { cx } from './cx'

type Described = { 'aria-describedby'?: string }

export type TooltipProps = {
  label: string
  className?: string
  /** One focusable element, usually a button. The label is exposed on hover and focus. */
  children: ReactNode
}

export function Tooltip({ label, className, children }: TooltipProps) {
  const id = useId()
  const child = isValidElement<Described>(children) ? children : <span tabIndex={0}>{children}</span>
  const described = [child.props['aria-describedby'], id].filter(Boolean).join(' ')
  return (
    <span className={cx('pg', 'pg-tooltip', className)}>
      {cloneElement(child as ReactElement<Described>, { 'aria-describedby': described })}
      <span id={id} role="tooltip" className="pg-tooltip__bubble">
        {label}
      </span>
    </span>
  )
}
