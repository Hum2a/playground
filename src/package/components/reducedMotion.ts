import { createContext, useContext } from 'react'

export const ReducedMotionContext = createContext(false)

/** True when an ancestor PlaygroundRoot set forceReducedMotion. */
export function usePlaygroundReducedMotion(): boolean {
  return useContext(ReducedMotionContext)
}
