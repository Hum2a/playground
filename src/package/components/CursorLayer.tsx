import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent } from 'react'
import { cx } from './cx'
import { prefersReducedMotion } from './reducedMotion'
import type { PlaygroundCursor } from './variants'

type TrailPoint = { id: number; x: number; y: number; kind?: 'click' | 'wake' }
type TargetBox = { x: number; y: number; w: number; h: number } | null

const INTERACTIVE_SELECTOR =
  'button, a[href], input, select, textarea, [role="tab"], [role="option"], [role="switch"]'
const PIXEL_GRID = 16
const SWARM_OFFSETS = [
  { x: -14, y: -10, delay: 40, size: 5 },
  { x: 14, y: -12, delay: 65, size: 4 },
  { x: -16, y: 10, delay: 90, size: 4 },
  { x: 16, y: 12, delay: 115, size: 5 },
  { x: 0, y: -18, delay: 140, size: 3 },
  { x: -6, y: 16, delay: 165, size: 4 },
  { x: 8, y: 4, delay: 190, size: 3 },
] as const

export type CursorController = {
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void
  onPointerDown: (event: PointerEvent<HTMLDivElement>) => void
  onPointerLeave: () => void
  layer: ReturnType<typeof renderCursorLayer>
}

function renderCursorLayer(
  cursor: PlaygroundCursor,
  active: boolean,
  pos: { x: number; y: number },
  targetBox: TargetBox,
  trail: readonly TrailPoint[],
) {
  if (cursor === 'none') return null

  const rootStyle = {
    '--pg-cur-x': `${pos.x}px`,
    '--pg-cur-y': `${pos.y}px`,
  } as CSSProperties

  return (
    <span
      className={cx('pg-cursor', `pg-cursor--${cursor}`)}
      data-cursor={cursor}
      data-active={active ? 'true' : undefined}
      style={rootStyle}
      aria-hidden="true"
    >
      {cursor === 'glow' ? <span className="pg-cursor__glow" /> : null}

      {cursor === 'target' ? (
        <span
          className={cx('pg-cursor__target', Boolean(targetBox) && 'pg-cursor__target--locked')}
          style={
            targetBox
              ? ({
                  '--pg-cur-tx': `${targetBox.x}px`,
                  '--pg-cur-ty': `${targetBox.y}px`,
                  '--pg-cur-tw': `${targetBox.w}px`,
                  '--pg-cur-th': `${targetBox.h}px`,
                } as CSSProperties)
              : undefined
          }
        >
          <span className="pg-cursor__corner pg-cursor__corner--tl" />
          <span className="pg-cursor__corner pg-cursor__corner--tr" />
          <span className="pg-cursor__corner pg-cursor__corner--bl" />
          <span className="pg-cursor__corner pg-cursor__corner--br" />
        </span>
      ) : null}

      {cursor === 'ghost'
        ? trail.map((point) => (
            <span
              key={point.id}
              className="pg-cursor__ghost"
              style={{ left: `${point.x}px`, top: `${point.y}px` }}
            />
          ))
        : null}

      {cursor === 'blob' ? (
        <>
          <span className="pg-cursor__blob" />
          <span className="pg-cursor__blob-core" />
        </>
      ) : null}

      {cursor === 'splash'
        ? trail.map((point) => (
            <span
              key={point.id}
              className={cx(
                'pg-cursor__splash',
                point.kind === 'click' && 'pg-cursor__splash--click',
              )}
              style={{ left: `${point.x}px`, top: `${point.y}px` }}
            />
          ))
        : null}

      {cursor === 'pixel'
        ? trail.map((point) => (
            <span
              key={point.id}
              className="pg-cursor__pixel"
              style={{ left: `${point.x}px`, top: `${point.y}px` }}
            />
          ))
        : null}

      {cursor === 'swarm'
        ? SWARM_OFFSETS.map((item, index) => (
            <span
              key={index}
              className="pg-cursor__swarm-dot"
              style={
                {
                  '--pg-sw-ox': `${item.x}px`,
                  '--pg-sw-oy': `${item.y}px`,
                  '--pg-sw-delay': `${item.delay}ms`,
                  '--pg-sw-size': `${item.size}px`,
                } as CSSProperties
              }
            />
          ))
        : null}

      {cursor === 'crosshair' ? (
        <>
          <span className="pg-cursor__axis-x" />
          <span className="pg-cursor__axis-y" />
          <span className="pg-cursor__reticle" />
        </>
      ) : null}
    </span>
  )
}

export function useCursorLayer(
  cursor: PlaygroundCursor,
  forceReducedMotion: boolean,
): CursorController {
  const [active, setActive] = useState(false)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [targetBox, setTargetBox] = useState<TargetBox>(null)
  const [trail, setTrail] = useState<TrailPoint[]>([])
  const lastTrailPos = useRef<{ x: number; y: number } | null>(null)
  const nextIdRef = useRef(0)
  const timersRef = useRef<number[]>([])

  const [prevCursor, setPrevCursor] = useState(cursor)
  if (cursor !== prevCursor) {
    setPrevCursor(cursor)
    setTrail([])
    setTargetBox(null)
    setActive(false)
  }

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
      timers.length = 0
    }
  }, [cursor])

  const pushPoint = (
    x: number,
    y: number,
    ttl: number,
    maxItems: number,
    kind?: 'click' | 'wake',
  ) => {
    const id = ++nextIdRef.current
    setTrail((prev) => [...prev.slice(-(maxItems - 1)), { id, x, y, kind }])
    const timer = window.setTimeout(() => {
      setTrail((prev) => prev.filter((item) => item.id !== id))
      const index = timersRef.current.indexOf(timer)
      if (index !== -1) timersRef.current.splice(index, 1)
    }, ttl)
    timersRef.current.push(timer)
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (cursor === 'none' || prefersReducedMotion(forceReducedMotion)) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const x = Math.round(event.clientX - rect.left)
    const y = Math.round(event.clientY - rect.top)
    setPos({ x, y })
    setActive(true)

    if (cursor === 'target') {
      const target =
        event.target instanceof Element ? event.target.closest(INTERACTIVE_SELECTOR) : null
      if (target && event.currentTarget.contains(target)) {
        const box = target.getBoundingClientRect()
        setTargetBox({
          x: Math.round(box.left - rect.left),
          y: Math.round(box.top - rect.top),
          w: Math.round(box.width),
          h: Math.round(box.height),
        })
      } else {
        setTargetBox(null)
      }
      return
    }

    if (cursor === 'ghost') {
      const prev = lastTrailPos.current
      if (!prev || Math.hypot(x - prev.x, y - prev.y) >= 10) {
        lastTrailPos.current = { x, y }
        pushPoint(x, y, 420, 10)
      }
      return
    }

    if (cursor === 'pixel') {
      const gx = Math.floor(x / PIXEL_GRID) * PIXEL_GRID
      const gy = Math.floor(y / PIXEL_GRID) * PIXEL_GRID
      const prev = lastTrailPos.current
      if (!prev || prev.x !== gx || prev.y !== gy) {
        lastTrailPos.current = { x: gx, y: gy }
        pushPoint(gx, gy, 440, 18)
      }
      return
    }

    if (cursor === 'splash') {
      const prev = lastTrailPos.current
      if (!prev || Math.hypot(x - prev.x, y - prev.y) >= 28) {
        lastTrailPos.current = { x, y }
        pushPoint(x, y, 480, 8, 'wake')
      }
    }
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (cursor !== 'splash' || prefersReducedMotion(forceReducedMotion)) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const x = Math.round(event.clientX - rect.left)
    const y = Math.round(event.clientY - rect.top)
    setPos({ x, y })
    setActive(true)
    pushPoint(x, y, 540, 10, 'click')
  }

  const onPointerLeave = () => {
    setActive(false)
    setTargetBox(null)
    lastTrailPos.current = null
  }

  const enabled = cursor !== 'none' && !prefersReducedMotion(forceReducedMotion)

  return {
    onPointerMove,
    onPointerDown,
    onPointerLeave,
    layer: enabled ? renderCursorLayer(cursor, active, pos, targetBox, trail) : null,
  }
}
