import { createContext, useContext } from 'react'

export const ReducedMotionContext = createContext(false)

/** True when an ancestor PlaygroundRoot set forceReducedMotion. */
export function usePlaygroundReducedMotion(): boolean {
  return useContext(ReducedMotionContext)
}

/** True when either PlaygroundRoot forced reduced motion or the OS prefers reduced motion. */
export function prefersReducedMotion(forced: boolean): boolean {
  if (forced) return true
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
