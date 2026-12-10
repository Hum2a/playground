import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { cx } from './cx'

export type DialogProps = {
  open: boolean
  title: string
  onClose: () => void
  className?: string
  children: ReactNode
}

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'

export function Dialog({ open, title, onClose, className, children }: DialogProps) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement
    const panel = panelRef.current
    const focusable = panel?.querySelector<HTMLElement>(FOCUSABLE)
    ;(focusable ?? panel)?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current()
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [open])

  if (!open) return null
  return (
    <div className={cx('pg', 'pg-dialog', className)}>
      <button type="button" className="pg-dialog__backdrop" aria-label="Close dialog" onClick={() => onCloseRef.current()} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="pg-dialog__panel"
      >
        <h2 id={titleId} className="pg-dialog__title">{title}</h2>
        <div className="pg-dialog__body">{children}</div>
      </div>
    </div>
  )
}
