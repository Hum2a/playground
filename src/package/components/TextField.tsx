import { useId } from 'react'
import type { ComponentProps } from 'react'
import { cx } from './cx'

export type TextFieldProps = Omit<ComponentProps<'input'>, 'children'> & {
  label: string
  hint?: string
  error?: string
}

export function TextField({
  label,
  hint,
  error,
  className,
  id,
  'aria-describedby': describedBy,
  ...rest
}: TextFieldProps) {
  const auto = useId()
  const fieldId = id ?? auto
  const hintId = hint ? `${fieldId}-hint` : undefined
  const errorId = error ? `${fieldId}-error` : undefined
  const described = [describedBy, error ? errorId : hintId].filter(Boolean).join(' ') || undefined
  return (
    <label className={cx('pg', 'pg-field', className)} htmlFor={fieldId}>
      <span className="pg-field__label">{label}</span>
      <input
        {...rest}
        id={fieldId}
        className="pg-field__input"
        aria-invalid={error ? true : undefined}
        aria-describedby={described}
      />
      {error ? (
        <span id={errorId} className="pg-field__error">
          {error}
        </span>
      ) : hint ? (
        <span id={hintId} className="pg-field__hint">
          {hint}
        </span>
      ) : null}
    </label>
  )
}
