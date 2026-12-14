/// <reference types="vite/client" />

declare module '*?raw' {
  const content: string
  export default content
}

declare module 'virtual:first-specimens' {
  import type { Specimen } from './specimens/types'
  import type { InspirationFranchiseId } from './specimens/inspiration'
  /** First catalogue entries in canonical order (see vite.config.ts). */
  export const firstSpecimens: Specimen[]
  export const usedFranchiseIds: InspirationFranchiseId[]
}
