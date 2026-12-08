import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import * as pkg from '../package/index'
import {
  ALL_IMPORT_INDEX,
  RUNTIME_EXPORTS,
  TYPE_EXPORTS,
} from './packageApiData'

describe('packageApiData completeness', () => {
  it('documents every runtime export from src/package/index.ts', () => {
    const actualRuntime = Object.keys(pkg).sort()
    const documentedRuntime = RUNTIME_EXPORTS.map((entry) => entry.symbol).sort()
    expect(documentedRuntime).toEqual(actualRuntime)
  })

  it('documents every exported TypeScript type/interface from src/package/index.ts', () => {
    const source = readFileSync(
      fileURLToPath(new URL('../package/index.ts', import.meta.url)),
      'utf8',
    )

    const typeBlockMatches = [...source.matchAll(/export\s+type\s*\{([^}]+)\}/g)]
    const reExportedTypes = typeBlockMatches.flatMap((m) =>
      m[1]
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean),
    )
    const declaredTypes = [
      ...source.matchAll(/export\s+(?:interface|type)\s+(\w+)/g),
    ].map((m) => m[1])

    const actualTypes = [...new Set([...reExportedTypes, ...declaredTypes])].sort()
    const documentedTypes = TYPE_EXPORTS.map((entry) => entry.symbol).sort()

    expect(documentedTypes).toEqual(actualTypes)
  })

  it('includes all runtime exports, subpath export, and types in ALL_IMPORT_INDEX', () => {
    expect(ALL_IMPORT_INDEX).toHaveLength(
      RUNTIME_EXPORTS.length + TYPE_EXPORTS.length + 1,
    )
    expect(ALL_IMPORT_INDEX.some((entry) => entry.category === 'subpath')).toBe(true)
  })
})
