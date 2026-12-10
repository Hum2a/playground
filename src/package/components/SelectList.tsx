import { useId, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { cx } from './cx'
import { useCrosshair } from './useCrosshair'

export type SelectListOption = {
  value: string
  label: string
  hint?: string
}

export type SelectListProps = {
  label: string
  options: readonly SelectListOption[]
  value?: string
  onValueChange?: (value: string) => void
  className?: string
}

export function SelectList({
  label,
  options,
  value,
  onValueChange,
  className,
}: SelectListProps) {
  const base = useId()
  const [internal, setInternal] = useState(options[0]?.value ?? '')
  const selected = value ?? (options.some((option) => option.value === internal) ? internal : (options[0]?.value ?? ''))
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === selected))
  const [active, setActive] = useState(selectedIndex)
  const activeIndex = options[active] ? active : selectedIndex
  const crosshair = useCrosshair<HTMLDivElement>(true)

  const commit = (next: string) => {
    setInternal(next)
    onValueChange?.(next)
  }

  const move = (index: number) => {
    const next = Math.min(options.length - 1, Math.max(0, index))
    setActive(next)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (options.length === 0) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      move(activeIndex + 1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      move(activeIndex - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      move(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      move(options.length - 1)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      const option = options[activeIndex]
      if (option) commit(option.value)
    }
  }

  return (
    <div className={cx('pg', 'pg-select', className)}>
      <div
        className="pg-select__list"
        role="listbox"
        aria-label={label}
        tabIndex={0}
        aria-activedescendant={options[activeIndex] ? `${base}-opt-${activeIndex}` : undefined}
        style={crosshair.style}
        onKeyDown={onKeyDown}
        onPointerMove={crosshair.onPointerMove}
        onPointerLeave={crosshair.onPointerLeave}
      >
        <span
          className="pg-crosshair"
          data-active={crosshair.active ? 'true' : undefined}
          aria-hidden="true"
        />
        {options.map((option, index) => {
          const isSelected = option.value === selected
          const isActive = index === activeIndex
          return (
            <div
              key={option.value}
              id={`${base}-opt-${index}`}
              role="option"
              aria-selected={isSelected}
              className={cx('pg-select__option', isActive && 'pg-select__option--active')}
              onClick={() => {
                setActive(index)
                commit(option.value)
              }}
            >
              <span className="pg-select__index" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="pg-select__copy">
                <span className="pg-select__label">{option.label}</span>
                {option.hint ? <span className="pg-select__hint">{option.hint}</span> : null}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
