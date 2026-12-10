import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { cx } from './cx'

const CELL_COUNT = 32
const VEIL_DURATION_MS = 460

// Deterministic pseudo-random stagger delays (0..220ms) to avoid SSR/hydration mismatches.
const CELL_DELAYS = Array.from({ length: CELL_COUNT }, (_, index) => ((index * 7 + 3) % CELL_COUNT) * 7)

export type PixelVeilProps = {
  /** Change this key to play a fresh pixel-dissolve transition. */
  triggerKey: string | number
  /** Whether to play on initial mount (default false). */
  playOnMount?: boolean
  /** Suppresses the veil under reduced motion. */
  reducedMotion?: boolean
  className?: string
}

export function PixelVeil({
  triggerKey,
  playOnMount = false,
  reducedMotion = false,
  className,
}: PixelVeilProps) {
  const [prevKey, setPrevKey] = useState(triggerKey)
  const [activeKey, setActiveKey] = useState<string | number | null>(
    playOnMount && !reducedMotion ? triggerKey : null,
  )

  if (triggerKey !== prevKey) {
    setPrevKey(triggerKey)
    setActiveKey(reducedMotion ? null : triggerKey)
  }

  useEffect(() => {
    if (activeKey === null || reducedMotion) return
    const timer = window.setTimeout(() => {
      setActiveKey((current) => (current === activeKey ? null : current))
    }, VEIL_DURATION_MS)
    return () => window.clearTimeout(timer)
  }, [activeKey, reducedMotion])

  if (activeKey === null || reducedMotion) return null

  return (
    <span key={String(activeKey)} className={cx('pg-pixel-veil', className)} aria-hidden="true">
      {CELL_DELAYS.map((delay, index) => (
        <span
          key={index}
          className="pg-pixel-veil__cell"
          style={{ '--pg-px-delay': `${delay}ms` } as CSSProperties}
        />
      ))}
    </span>
  )
}
