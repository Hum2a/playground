import { useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import { prefersReducedMotion, usePlaygroundReducedMotion } from './reducedMotion'

export type CrosshairBindings<T extends HTMLElement> = {
  active: boolean
  style: CSSProperties | undefined
  onPointerMove: (event: PointerEvent<T>) => void
  onPointerLeave: () => void
}

export function useCrosshair<T extends HTMLElement>(enabled = true): CrosshairBindings<T> {
  const forcedReduced = usePlaygroundReducedMotion()
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)

  const onPointerMove = (event: PointerEvent<T>) => {
    if (!enabled || prefersReducedMotion(forcedReduced)) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const x = Math.round(event.clientX - rect.left)
    const y = Math.round(event.clientY - rect.top)
    setPos({ x, y })
  }

  const onPointerLeave = () => {
    setPos(null)
  }

  const active = enabled && pos !== null && !prefersReducedMotion(forcedReduced)
  const style: CSSProperties | undefined = active
    ? ({ '--pg-cx': `${pos.x}px`, '--pg-cy': `${pos.y}px` } as CSSProperties)
    : undefined

  return { active, style, onPointerMove, onPointerLeave }
}
