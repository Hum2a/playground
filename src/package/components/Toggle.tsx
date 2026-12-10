import type { ComponentProps } from 'react'
import { cx } from './cx'

export type ToggleProps = Omit<ComponentProps<'button'>, 'onChange' | 'children' | 'role'> & {
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

export function Toggle({
  label,
  checked,
  onCheckedChange,
  className,
  type = 'button',
  ...rest
}: ToggleProps) {
  return (
    <button
      {...rest}
      type={type}
      role="switch"
      aria-checked={checked}
      className={cx('pg', 'pg-toggle', checked && 'pg-toggle--on', className)}
      onClick={(event) => {
        rest.onClick?.(event)
        if (!event.defaultPrevented) onCheckedChange(!checked)
      }}
    >
      <span className="pg-toggle__track" aria-hidden="true">
        <span className="pg-toggle__thumb" />
      </span>
      <span className="pg-toggle__label">{label}</span>
      <span className="pg-sr">{checked ? 'On' : 'Off'}</span>
    </button>
  )
}
