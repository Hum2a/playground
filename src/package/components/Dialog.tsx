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

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function enabledFocusable(panel: HTMLElement): HTMLElement[] {
  return [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-disabled') !== 'true',
  )
}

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
    const first = panel ? enabledFocusable(panel)[0] : undefined
    ;(first ?? panel)?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab' || !panel) return
      const items = enabledFocusable(panel)
      if (items.length === 0) {
        event.preventDefault()
        panel.focus()
        return
      }
      const firstItem = items[0]
      const lastItem = items[items.length - 1]
      const active = document.activeElement
      const inside = active instanceof Node && panel.contains(active)
      if (event.shiftKey && (!inside || active === firstItem)) {
        event.preventDefault()
        lastItem.focus()
      } else if (!event.shiftKey && (!inside || active === lastItem)) {
        event.preventDefault()
        firstItem.focus()
      }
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
