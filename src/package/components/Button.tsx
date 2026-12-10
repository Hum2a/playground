import type { ComponentProps, ReactNode } from 'react'
import { cx } from './cx'
import type { ButtonSize, ButtonVariant } from './variants'

export type ButtonProps = Omit<ComponentProps<'button'>, 'children'> & {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Sets `aria-busy` and blocks activation. The label stays visible. */
  loading?: boolean
  children: ReactNode
}

export function Button({
  variant = 'solid',
  size = 'md',
  loading = false,
  className,
  children,
  type = 'button',
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={cx('pg', 'pg-button', `pg-button--${variant}`, `pg-button--${size}`, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
    >
      <span className="pg-button__label">{children}</span>
      {loading ? <span className="pg-button__status">Working</span> : null}
    </button>
  )
}

export type IconButtonProps = Omit<ComponentProps<'button'>, 'children' | 'aria-label'> & {
  /** Accessible name. Icon buttons have no visible text. */
  label: string
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  children: ReactNode
}

export function IconButton({
  label,
  variant = 'ghost',
  size = 'md',
  loading = false,
  className,
  children,
  type = 'button',
  disabled,
  ...rest
}: IconButtonProps) {
  return (
    <>
      <button
        {...rest}
        type={type}
        aria-label={label}
        className={cx(
          'pg',
          'pg-button',
          'pg-button--icon',
          `pg-button--${variant}`,
          `pg-button--${size}`,
          className,
        )}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
      >
        <span aria-hidden="true">{children}</span>
      </button>
      <span className="pg-sr" role="status">
        {loading ? `${label}, working` : ''}
      </span>
    </>
  )
}
