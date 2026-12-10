import type { ComponentProps } from 'react'
import { cx } from './cx'
import { ReducedMotionContext } from './reducedMotion'
import type { PlaygroundTheme } from './variants'

export type PlaygroundRootProps = ComponentProps<'div'> & {
  theme?: PlaygroundTheme
  /** Sets the archive reduced-motion override for kit motion and nested specimens. */
  forceReducedMotion?: boolean
}

export function PlaygroundRoot({
  theme = 'dark',
  forceReducedMotion = false,
  className,
  children,
  ...rest
}: PlaygroundRootProps) {
  return (
    <div
      {...rest}
      className={cx('pg', 'pg-root', theme === 'light' && 'pg-theme-light', className)}
      data-pg-theme={theme}
      data-force-reduced-motion={forceReducedMotion ? 'true' : undefined}
    >
      <ReducedMotionContext.Provider value={forceReducedMotion}>{children}</ReducedMotionContext.Provider>
    </div>
  )
}
