// Node catalogue API (`@hum2a/playground/catalog`). React-free.
// Reads generated files under catalog/. Does not import the specimen registry.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildPrompt } from '../prompt/buildPrompt'
import {
  filterSpecimens,
  type CatalogIndex,
  type CatalogQuery,
  type CatalogRecord,
  type CatalogSummary,
  type SpecimenPromptMode,
  type SpecimenSource,
} from './catalogQuery'

export type {
  CatalogIndex,
  CatalogPrompts,
  CatalogQuery,
  CatalogRecord,
  CatalogSummary,
  SpecimenPromptMode,
  SpecimenSource,
} from './catalogQuery'

const catalogRoot = join(dirname(fileURLToPath(import.meta.url)), '../catalog')

let indexCache: CatalogIndex | undefined

function readIndex(): CatalogIndex {
  if (!indexCache) {
    const raw = readFileSync(join(catalogRoot, 'index.json'), 'utf8')
    indexCache = JSON.parse(raw) as CatalogIndex
  }
  return indexCache
}

function resolveId(idOrRef: string): string | undefined {
  const key = idOrRef.trim()
  if (!key) return undefined
  const specimens = readIndex().specimens
  const byId = specimens.find((specimen) => specimen.id === key)
  if (byId) return byId.id
  const ref = key.toUpperCase()
  return specimens.find((specimen) => specimen.ref.toUpperCase() === ref)?.id
}

function readRecord(id: string): CatalogRecord | undefined {
  if (!/^[a-z0-9-]+$/.test(id)) return undefined
  try {
    const raw = readFileSync(join(catalogRoot, 'specimens', `${id}.json`), 'utf8')
    return JSON.parse(raw) as CatalogRecord
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') {
      return undefined
    }
    throw error
  }
}

/** Search index: version plus one summary per specimen, in catalogue order. */
export function readCatalogIndex(): CatalogIndex {
  return readIndex()
}

/** List summaries. A query filters by text, tag, facet, franchise, or work. */
export function listSpecimens(query?: CatalogQuery): CatalogSummary[] {
  return filterSpecimens(readIndex().specimens, query)
}

/** Case-insensitive text search across slug, ref, title, blurb, tags, and inspiration. */
export function searchSpecimens(text: string): CatalogSummary[] {
  return listSpecimens({ text })
}

/** One summary by slug or SPX reference. Unknown values return undefined. */
export function getCatalogSpecimen(idOrRef: string): CatalogSummary | undefined {
  const id = resolveId(idOrRef)
  if (!id) return undefined
  return readIndex().specimens.find((specimen) => specimen.id === id)
}

/**
 * Full record for one specimen: metadata, source, spec, contract, and prompts.
 * Reads that specimen's JSON only.
 */
export function getSpecimenRecord(idOrRef: string): CatalogRecord | undefined {
  const id = resolveId(idOrRef)
  if (!id) return undefined
  return readRecord(id)
}

/**
 * Prompt text. `full` is the exact recreate prompt. `adapt` is the port-into-this-codebase prompt.
 * `code` and `contract` match the archive copy-button modes. Unknown ids return undefined.
 */
export function getSpecimenPrompt(
  idOrRef: string,
  mode: SpecimenPromptMode = 'full',
): string | undefined {
  const record = getSpecimenRecord(idOrRef)
  if (!record) return undefined
  if (mode === 'full') return record.prompts.full
  if (mode === 'adapt') return record.prompts.adapt
  const { prompts: _prompts, ...specimen } = record
  return buildPrompt(specimen, mode)
}

/** Original HTML, CSS, optional JS, spec, contract, and usage notes for one specimen. */
export function getSpecimenSource(idOrRef: string): SpecimenSource | undefined {
  const record = getSpecimenRecord(idOrRef)
  if (!record) return undefined
  return {
    html: record.files.html,
    css: record.files.css,
    ...(record.files.js ? { js: record.files.js } : {}),
    spec: record.spec,
    contract: record.contract,
    ...(record.scaffold ?? record.preview.scaffold
      ? { scaffold: record.scaffold ?? record.preview.scaffold }
      : {}),
    ...(record.integration ? { integration: record.integration } : {}),
    ...(record.acceptance ? { acceptance: record.acceptance } : {}),
  }
}
