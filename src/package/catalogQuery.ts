import type { SpecimenInspiration, SpecimenResolved } from '../specimens/types'

/** Pasteable prompts generated from the specimen. `full` matches the archive copy button. */
export interface CatalogPrompts {
  /** Exact recreate prompt (`buildPrompt` mode `full`). */
  full: string
  /** Port-into-this-codebase prompt. */
  adapt: string
}

export type CatalogRecord = SpecimenResolved & {
  prompts: CatalogPrompts
}

/** Search row. Source, spec, contract, and prompts live on the per-specimen file. */
export type CatalogSummary = Pick<
  SpecimenResolved,
  | 'id'
  | 'ref'
  | 'title'
  | 'blurb'
  | 'origin'
  | 'facets'
  | 'inspiredBy'
  | 'tags'
  | 'deps'
  | 'motion'
> & {
  preview: {
    width: number
    height: number
    background: SpecimenResolved['preview']['background']
    label: string
  }
}

export interface CatalogIndex {
  name: string
  version: string
  description: string
  specimens: CatalogSummary[]
}

export interface CatalogQuery {
  /** Case-insensitive match across slug, ref, title, blurb, tags, origin, and inspiration. */
  text?: string
  tag?: string
  kind?: SpecimenResolved['facets']['kind']
  tech?: SpecimenResolved['facets']['tech']
  scope?: SpecimenResolved['facets']['scope']
  intensity?: SpecimenResolved['facets']['intensity']
  franchise?: SpecimenInspiration['franchise'] | string
  work?: string
}

export type SpecimenPromptMode = 'full' | 'adapt' | 'code' | 'contract'

export interface SpecimenSource {
  html: string
  css: string
  js?: string
  spec: string
  contract: unknown
  scaffold?: string
  integration?: string[]
  acceptance?: string[]
}

export function filterSpecimens(
  specimens: readonly CatalogSummary[],
  query: CatalogQuery = {},
): CatalogSummary[] {
  const text = query.text?.trim().toLowerCase()
  const tag = query.tag?.trim().toLowerCase()
  const franchise = query.franchise?.trim().toLowerCase()
  const work = query.work?.trim().toLowerCase()
  return specimens.filter((specimen) => {
    if (query.kind && specimen.facets.kind !== query.kind) return false
    if (query.tech && specimen.facets.tech !== query.tech) return false
    if (query.scope && specimen.facets.scope !== query.scope) return false
    if (query.intensity && specimen.facets.intensity !== query.intensity) return false
    if (tag && !specimen.tags.some((item) => item.toLowerCase() === tag)) return false
    if (franchise && specimen.inspiredBy?.franchise.toLowerCase() !== franchise) return false
    if (work && !specimen.inspiredBy?.works?.some((item) => item.toLowerCase() === work)) return false
    if (text && !haystack(specimen).includes(text)) return false
    return true
  })
}

export function renderSpecimenMarkdown(record: Pick<CatalogRecord, 'prompts'>): string {
  return `${record.prompts.adapt.trimEnd()}\n\n${record.prompts.full.trimEnd()}\n`
}

function haystack(specimen: CatalogSummary): string {
  return [
    specimen.id,
    specimen.ref,
    specimen.title,
    specimen.blurb,
    specimen.origin.project,
    specimen.origin.surface ?? '',
    specimen.inspiredBy?.franchise ?? '',
    ...(specimen.inspiredBy?.works ?? []),
    ...specimen.tags,
    specimen.facets.kind,
    specimen.facets.tech,
    specimen.facets.scope,
    specimen.facets.intensity,
  ]
    .join(' ')
    .toLowerCase()
}
