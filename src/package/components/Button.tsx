import { useEffect, useRef, useState } from 'react'
import type { ComponentProps, CSSProperties, MouseEvent, PointerEvent, ReactNode } from 'react'
import { cx } from './cx'
import { prefersReducedMotion, usePlaygroundReducedMotion } from './reducedMotion'
import type { ButtonSize, ButtonVariant } from './variants'

type SparkBurst = { id: number; x: number; y: number }

const SPARK_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const
const SPARK_DURATION_MS = 380
const MAGNET_MAX_PX = 4
const MAGNET_STRENGTH = 0.25

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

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
  onClick,
  ...rest
}: ButtonProps) {
  const forcedReduced = usePlaygroundReducedMotion()
  const [bursts, setBursts] = useState<SparkBurst[]>([])
  const nextIdRef = useRef(0)
  const timersRef = useRef<number[]>([])

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
      timers.length = 0
    }
  }, [])

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    if (disabled || loading || prefersReducedMotion(forcedReduced)) return
    const rect = event.currentTarget.getBoundingClientRect()
    const isKeyboard = event.clientX === 0 && event.clientY === 0
    const x = isKeyboard ? rect.width / 2 : event.clientX - rect.left
    const y = isKeyboard ? rect.height / 2 : event.clientY - rect.top
    const id = ++nextIdRef.current
    setBursts((prev) => [...prev.slice(-2), { id, x, y }])
    const timer = window.setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== id))
      const index = timersRef.current.indexOf(timer)
      if (index !== -1) timersRef.current.splice(index, 1)
    }, SPARK_DURATION_MS)
    timersRef.current.push(timer)
  }

  return (
    <button
      {...rest}
      type={type}
      className={cx('pg', 'pg-button', `pg-button--${variant}`, `pg-button--${size}`, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onClick={handleClick}
    >
      <span className="pg-button__label">{children}</span>
      {loading ? <span className="pg-button__status">Working</span> : null}
      {bursts.length > 0 ? (
        <span className="pg-button__sparks" aria-hidden="true">
          {bursts.map((burst) => (
            <span
              key={burst.id}
              className="pg-button__burst"
              style={{ left: `${burst.x}px`, top: `${burst.y}px` }}
            >
              {SPARK_ANGLES.map((angle) => (
                <span
                  key={angle}
                  className="pg-button__spark"
                  style={{ '--pg-spark-angle': `${angle}deg` } as CSSProperties}
                />
              ))}
            </span>
          ))}
        </span>
      ) : null}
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
  style,
  onPointerMove,
  onPointerLeave,
  ...rest
}: IconButtonProps) {
  const forcedReduced = usePlaygroundReducedMotion()
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const active = !(disabled || loading)

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerMove?.(event)
    if (!active || prefersReducedMotion(forcedReduced)) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const dx = clamp((event.clientX - (rect.left + rect.width / 2)) * MAGNET_STRENGTH, -MAGNET_MAX_PX, MAGNET_MAX_PX)
    const dy = clamp((event.clientY - (rect.top + rect.height / 2)) * MAGNET_STRENGTH, -MAGNET_MAX_PX, MAGNET_MAX_PX)
    setOffset({ x: Math.round(dx * 10) / 10, y: Math.round(dy * 10) / 10 })
  }

  const handlePointerLeave = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerLeave?.(event)
    if (offset.x !== 0 || offset.y !== 0) setOffset({ x: 0, y: 0 })
  }

  const magnetStyle: CSSProperties | undefined =
    active && (offset.x !== 0 || offset.y !== 0)
      ? ({
          ...style,
          '--pg-mag-x': `${offset.x}px`,
          '--pg-mag-y': `${offset.y}px`,
        } as CSSProperties)
      : style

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
        style={magnetStyle}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <span className="pg-button__glyph" aria-hidden="true">{children}</span>
      </button>
      <span className="pg-sr" role="status">
        {loading ? `${label}, working` : ''}
      </span>
    </>
  )
}
