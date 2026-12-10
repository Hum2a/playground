import { useId, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { cx } from './cx'

export type TabItem = {
  id: string
  label: string
  panel: ReactNode
}

export type TabsProps = {
  label: string
  items: readonly TabItem[]
  value?: string
  onValueChange?: (id: string) => void
  className?: string
}

export function Tabs({ label, items, value, onValueChange, className }: TabsProps) {
  const base = useId()
  const [internal, setInternal] = useState(items[0]?.id ?? '')
  const selected = value ?? internal

  const select = (id: string) => {
    setInternal(id)
    onValueChange?.(id)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (items.length === 0) return
    const index = Math.max(0, items.findIndex((item) => item.id === selected))
    let next = index
    if (event.key === 'ArrowRight') next = (index + 1) % items.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + items.length) % items.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = items.length - 1
    else return
    event.preventDefault()
    const item = items[next]
    if (item) select(item.id)
  }

  return (
    <div className={cx('pg', 'pg-tabs', className)}>
      <div role="tablist" aria-label={label} className="pg-tabs__list" onKeyDown={onKeyDown}>
        {items.map((item) => {
          const on = item.id === selected
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`${base}-tab-${item.id}`}
              aria-selected={on}
              aria-controls={`${base}-panel-${item.id}`}
              tabIndex={on ? 0 : -1}
              className={cx('pg-tabs__tab', on && 'pg-tabs__tab--on')}
              onClick={() => select(item.id)}
            >
              {item.label}
            </button>
          )
        })}
      </div>
      {items.map((item) => {
        const on = item.id === selected
        return (
          <div
            key={item.id}
            role="tabpanel"
            id={`${base}-panel-${item.id}`}
            aria-labelledby={`${base}-tab-${item.id}`}
            hidden={!on}
            tabIndex={0}
            className="pg-tabs__panel"
          >
            {on ? item.panel : null}
          </div>
        )
      })}
    </div>
  )
}
