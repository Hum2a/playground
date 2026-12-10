import type { ComponentProps } from 'react'
import { cx } from './cx'
import { useCursorLayer } from './CursorLayer'
import { ReducedMotionContext } from './reducedMotion'
import type { PlaygroundCursor, PlaygroundTheme } from './variants'

export type PlaygroundRootProps = ComponentProps<'div'> & {
  theme?: PlaygroundTheme
  /** Sets the archive reduced-motion override for kit motion and nested specimens. */
  forceReducedMotion?: boolean
  /** Optional pointer-tracking cursor animation scoped to this root. Defaults to `none`. */
  cursor?: PlaygroundCursor
}

export function PlaygroundRoot({
  theme = 'dark',
  forceReducedMotion = false,
  cursor = 'none',
  className,
  children,
  onPointerMove,
  onPointerDown,
  onPointerLeave,
  ...rest
}: PlaygroundRootProps) {
  const cursorLayer = useCursorLayer(cursor, forceReducedMotion)
  return (
    <div
      {...rest}
      className={cx('pg', 'pg-root', theme === 'light' && 'pg-theme-light', className)}
      data-pg-theme={theme}
      data-pg-cursor={cursor !== 'none' ? cursor : undefined}
      data-force-reduced-motion={forceReducedMotion ? 'true' : undefined}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        cursorLayer.onPointerMove(event)
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event)
        cursorLayer.onPointerDown(event)
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        cursorLayer.onPointerLeave()
      }}
    >
      <ReducedMotionContext.Provider value={forceReducedMotion}>{children}</ReducedMotionContext.Provider>
      {cursorLayer.layer}
    </div>
  )
}
