import playgroundPackage from '../../packages/playground/package.json'
import { KIT_RUNTIME, KIT_TYPES } from './kitApiData'
import { INSPIRATION_DIRECTORY, INSPIRATION_FRANCHISE_IDS } from '../specimens/inspiration'
import {
  FACET_KEYS,
  SPECIMEN_INTENSITIES,
  SPECIMEN_KINDS,
  SPECIMEN_SCOPES,
  SPECIMEN_TECHS,
} from '../specimens/taxonomy'

export const PACKAGE_NAME = '@hum2a/playground'
export const PACKAGE_VERSION = playgroundPackage.version

export type ImportCategory = 'runtime' | 'subpath' | 'type'
export type ImportBadge =
  | 'const'
  | 'function'
  | 'async function'
  | 'default'
  | 'interface'
  | 'type'
  | 'stylesheet'

export interface ImportIndexEntry {
  id: string
  symbol: string
  from: string
  category: ImportCategory
  badge: ImportBadge
  summary: string
  importStatement: string
  /** Button label when the copied value is not an import. */
  copyLabel?: string
}

export interface ParamDoc {
  name: string
  type: string
  required: boolean
  description: string
}

export interface RuntimeExportDoc {
  id: string
  symbol: string
  badge: ImportBadge
  from: string
  importStatement: string
  signature: string
  returns: string
  summary: string
  details: string[]
  params?: ParamDoc[]
  example: string
  exampleLabel: string
}

export interface TypeFieldDoc {
  name: string
  type: string
  optional?: boolean
  description: string
}

export interface TypeExportDoc {
  id: string
  symbol: string
  group: 'core' | 'preview' | 'taxonomy' | 'inspiration' | 'kit'
  badge: 'interface' | 'type'
  importStatement: string
  summary: string
  definition: string
  fields?: TypeFieldDoc[]
  values?: readonly string[]
}

export interface RecipeTab {
  id: string
  label: string
  filename: string
  summary: string
  code: string
  note: string
}

export const PACKAGE_MANAGERS = [
  { id: 'npm', label: 'npm', command: `npm install ${PACKAGE_NAME}` },
  { id: 'pnpm', label: 'pnpm', command: `pnpm add ${PACKAGE_NAME}` },
  { id: 'yarn', label: 'yarn', command: `yarn add ${PACKAGE_NAME}` },
  { id: 'bun', label: 'bun', command: `bun add ${PACKAGE_NAME}` },
] as const

export const ALL_INSPIRATION_WORKS: readonly string[] = INSPIRATION_FRANCHISE_IDS.flatMap(
  (franchise) => Object.keys(INSPIRATION_DIRECTORY[franchise].works),
)

export const RUNTIME_EXPORTS: readonly RuntimeExportDoc[] = [
  {
    id: 'export-specimens',
    symbol: 'specimens',
    badge: 'const',
    from: PACKAGE_NAME,
    importStatement: `import { specimens } from '${PACKAGE_NAME}'`,
    signature: 'const specimens: Specimen[]',
    returns: 'Specimen[]',
    summary:
      'The complete catalogue metadata array in canonical display order. Lightweight enough to search and filter without loading any specimen HTML, CSS, or JS.',
    details: [
      'Treat every entry and the array itself as read-only.',
      'Importing specimens does not load payloads or execute specimen JavaScript.',
      'Pair with facets, tags, and inspiredBy to filter before calling resolvePayload().',
    ],
    exampleLabel: 'Filter catalogue metadata without loading payloads',
    example: `import { specimens } from '${PACKAGE_NAME}'

const cssLoops = specimens.filter(
  (s) => s.facets.kind === 'loop' && s.facets.tech === 'css-only',
)

console.log(cssLoops.map((s) => \`\${s.ref} — \${s.title}\`))`,
  },
  {
    id: 'export-getSpecimen',
    symbol: 'getSpecimen',
    badge: 'function',
    from: PACKAGE_NAME,
    importStatement: `import { getSpecimen } from '${PACKAGE_NAME}'`,
    signature: 'function getSpecimen(idOrRef: string): Specimen | undefined',
    returns: 'Specimen | undefined',
    summary:
      'Synchronous lookup by exact slug (e.g. "blink-selection") or case-insensitive SPX catalogue reference (e.g. "spx-2950"). Trims surrounding whitespace.',
    params: [
      {
        name: 'idOrRef',
        type: 'string',
        required: true,
        description:
          'Exact specimen slug or case-insensitive SPX reference. Surrounding whitespace is ignored.',
      },
    ],
    details: [
      'Returns undefined when no specimen matches — misses are normal, not thrown errors.',
      'Prefer getSpecimen(value) over dynamic subpath imports when the identifier is chosen at runtime.',
      'Returns the same catalogue Specimen object reference found in specimens.',
    ],
    exampleLabel: 'Look up by slug or SPX reference',
    example: `import { getSpecimen } from '${PACKAGE_NAME}'

const bySlug = getSpecimen('blink-selection')
const byRef = getSpecimen(' spx-2950 ')
const missing = getSpecimen('does-not-exist') // undefined

console.log(bySlug === byRef) // true`,
  },
  {
    id: 'export-resolvePayload',
    symbol: 'resolvePayload',
    badge: 'async function',
    from: PACKAGE_NAME,
    importStatement: `import { resolvePayload } from '${PACKAGE_NAME}'`,
    signature: 'function resolvePayload(specimen: Specimen): Promise<SpecimenPayload>',
    returns: 'Promise<SpecimenPayload>',
    summary:
      'Asynchronously loads a specimen’s original source files (HTML, CSS, optional JS), Markdown spec, contract metadata, and optional scaffold or notes.',
    params: [
      {
        name: 'specimen',
        type: 'Specimen',
        required: true,
        description:
          'A catalogue metadata entry from specimens, getSpecimen(), or a direct subpath import.',
      },
    ],
    details: [
      'Memoized by specimen.id so repeated calls for the same specimen share one load.',
      'JavaScript is returned as a source string in files.js (when present) and never executed by this call.',
      'HTML may be a fragment intended for payload.scaffold (or specimen.preview.scaffold) rather than a full document.',
    ],
    exampleLabel: 'Load original source files and spec',
    example: `import { getSpecimen, resolvePayload } from '${PACKAGE_NAME}'

const specimen = getSpecimen('SPX-2950')
if (specimen) {
  const { files, spec, contract, integration } = await resolvePayload(specimen)
  console.log(files.html, files.css, files.js ?? '(css-only)')
  console.log(spec, contract, integration)
}`,
  },
  {
    id: 'export-resolveSpecimen',
    symbol: 'resolveSpecimen',
    badge: 'async function',
    from: PACKAGE_NAME,
    importStatement: `import { resolveSpecimen } from '${PACKAGE_NAME}'`,
    signature: 'function resolveSpecimen(specimen: Specimen): Promise<SpecimenResolved>',
    returns: 'Promise<SpecimenResolved>',
    summary:
      'Resolves a specimen’s payload and merges it with its metadata into a single plain object, omitting the loadPayload method.',
    params: [
      {
        name: 'specimen',
        type: 'Specimen',
        required: true,
        description: 'A Specimen metadata entry to hydrate with its payload.',
      },
    ],
    details: [
      'Useful when serializing specimen data, building prompts, or passing a single hydrated object to a component.',
      'Backed by resolvePayload(specimen), so payload loading is memoized by specimen.id.',
      'The returned SpecimenResolved type is Omit<Specimen, "loadPayload"> & SpecimenPayload.',
    ],
    exampleLabel: 'Hydrate metadata and payload together',
    example: `import { getSpecimen, resolveSpecimen } from '${PACKAGE_NAME}'

const entry = getSpecimen('blink-selection')
if (entry) {
  const full = await resolveSpecimen(entry)
  console.log(full.ref, full.title, full.files.css.length)
}`,
  },
  {
    id: 'export-getSpecimenFrameProps',
    symbol: 'getSpecimenFrameProps',
    badge: 'async function',
    from: PACKAGE_NAME,
    importStatement: `import { getSpecimenFrameProps } from '${PACKAGE_NAME}'`,
    signature:
      'function getSpecimenFrameProps(idOrRef: string, options?: SpecimenFrameOptions): Promise<SpecimenFrameProps | undefined>',
    returns: 'Promise<SpecimenFrameProps | undefined>',
    summary:
      'Loads a specimen and composes ready-to-spread sandboxed iframe attributes: title, sandbox ("allow-scripts"), srcDoc, width, and height.',
    params: [
      {
        name: 'idOrRef',
        type: 'string',
        required: true,
        description: 'Exact specimen slug or case-insensitive SPX reference.',
      },
      {
        name: 'options',
        type: 'SpecimenFrameOptions',
        required: false,
        description:
          'Optional settings. Pass { forceReducedMotion: true } to apply the archive reduced-motion override.',
      },
    ],
    details: [
      'Returns undefined when idOrRef does not match any specimen.',
      'Always sets sandbox to "allow-scripts" — never add "allow-same-origin" alongside it.',
      'Suggested width and height are defaults; style the iframe to fit your layout.',
      'Does not execute scripts until a browser mounts the iframe with srcDoc.',
    ],
    exampleLabel: 'Render a sandboxed iframe in React or DOM',
    example: `import { getSpecimenFrameProps } from '${PACKAGE_NAME}'

const props = await getSpecimenFrameProps('SPX-2950', {
  forceReducedMotion: false,
})

if (props) {
  // React: <iframe {...props} loading="lazy" />
  // DOM:
  const frame = document.createElement('iframe')
  frame.title = props.title
  frame.setAttribute('sandbox', props.sandbox)
  frame.width = String(props.width)
  frame.height = String(props.height)
  frame.srcdoc = props.srcDoc
  document.body.append(frame)
}`,
  },
  ...KIT_RUNTIME,
]

export const TYPE_EXPORTS: readonly TypeExportDoc[] = [
  {
    id: 'type-Specimen',
    symbol: 'Specimen',
    group: 'core',
    badge: 'interface',
    importStatement: `import type { Specimen } from '${PACKAGE_NAME}'`,
    summary:
      'Metadata-only catalogue entry returned by specimens, getSpecimen(), and every subpath default export.',
    definition: `export interface Specimen {
  id: string
  ref: string
  title: string
  blurb: string
  origin: { project: string; surface?: string }
  facets: SpecimenFacets
  inspiredBy?: SpecimenInspiration
  tags: string[]
  deps: 'none' | string[]
  motion: {
    loops: boolean
    respectsReducedMotion: boolean
    reducedMotionNote?: string
  }
  loadPayload: () => Promise<SpecimenPayload>
  preview: {
    width: number
    height: number
    background: 'card' | 'page' | 'grid' | 'dark'
    scaffold?: string
    label: string
  }
  integration?: string[]
  acceptance?: string[]
}`,
    fields: [
      { name: 'id', type: 'string', description: 'Exact slug used in subpath imports (e.g. "blink-selection").' },
      { name: 'ref', type: 'string', description: 'Browseable catalogue reference (e.g. "SPX-2950").' },
      { name: 'title / blurb', type: 'string', description: 'Human-readable name and short description for discovery.' },
      { name: 'origin', type: '{ project: string; surface?: string }', description: 'Source project and optional surface context.' },
      { name: 'facets', type: 'SpecimenFacets', description: 'Four fixed taxonomy axes: kind, tech, scope, and intensity.' },
      { name: 'inspiredBy', type: 'SpecimenInspiration', optional: true, description: 'Optional franchise and work lineage.' },
      { name: 'tags', type: 'string[]', description: 'Freeform effect flavor tags (not an exhaustive taxonomy).' },
      { name: 'deps', type: "'none' | string[]", description: 'Specimen-level dependency hints, not npm install commands.' },
      { name: 'motion', type: '{ loops, respectsReducedMotion, reducedMotionNote? }', description: 'Looping and reduced-motion behavior metadata.' },
      { name: 'loadPayload', type: '() => Promise<SpecimenPayload>', description: 'Async loader for HTML/CSS/JS, spec, and contract.' },
      { name: 'preview', type: '{ width, height, background, scaffold?, label }', description: 'Suggested frame dimensions, backdrop, optional scaffold, and accessible title.' },
      { name: 'integration / acceptance', type: 'string[]', optional: true, description: 'Fallback notes on older entries; prefer payload.integration and payload.acceptance when present.' },
    ],
  },
  {
    id: 'type-SpecimenPayload',
    symbol: 'SpecimenPayload',
    group: 'core',
    badge: 'interface',
    importStatement: `import type { SpecimenPayload } from '${PACKAGE_NAME}'`,
    summary:
      'Heavy specimen payload loaded on demand via resolvePayload() or specimen.loadPayload().',
    definition: `export interface SpecimenPayload {
  files: { html: string; css: string; js?: string }
  spec: string
  contract: unknown
  scaffold?: string
  integration?: string[]
  acceptance?: string[]
}`,
    fields: [
      { name: 'files', type: '{ html: string; css: string; js?: string }', description: 'Verbatim portable source strings. js is omitted for css-only specimens.' },
      { name: 'spec', type: 'string', description: 'Markdown specification describing timing, choreography, and structure.' },
      { name: 'contract', type: 'unknown', description: 'Specimen-specific integration contract. Narrow per specimen rather than assuming one global schema.' },
      { name: 'scaffold', type: 'string', optional: true, description: 'Optional host wrapper HTML when files.html is a fragment.' },
      { name: 'integration', type: 'string[]', optional: true, description: 'Checklist of integration notes for embedding or adapting.' },
      { name: 'acceptance', type: 'string[]', optional: true, description: 'Verification criteria for visual, keyboard, and reduced-motion checks.' },
    ],
  },
  {
    id: 'type-SpecimenResolved',
    symbol: 'SpecimenResolved',
    group: 'core',
    badge: 'type',
    importStatement: `import type { SpecimenResolved } from '${PACKAGE_NAME}'`,
    summary:
      'Combined metadata and resolved payload returned by resolveSpecimen(), without the loadPayload loader method.',
    definition: `export type SpecimenResolved = Omit<Specimen, 'loadPayload'> & SpecimenPayload`,
  },
  {
    id: 'type-SpecimenFrameProps',
    symbol: 'SpecimenFrameProps',
    group: 'preview',
    badge: 'interface',
    importStatement: `import type { SpecimenFrameProps } from '${PACKAGE_NAME}'`,
    summary:
      'Sandboxed iframe attributes returned by getSpecimenFrameProps(). Safe to spread onto a React <iframe> or assign to a DOM element.',
    definition: `export interface SpecimenFrameProps {
  title: string
  sandbox: 'allow-scripts'
  srcDoc: string
  width: number
  height: number
}`,
    fields: [
      { name: 'title', type: 'string', description: 'Accessible frame label derived from specimen.preview.label.' },
      { name: 'sandbox', type: "'allow-scripts'", description: 'Always strictly "allow-scripts" — never includes allow-same-origin.' },
      { name: 'srcDoc', type: 'string', description: 'Self-contained HTML document composed from the specimen files and scaffold.' },
      { name: 'width / height', type: 'number', description: 'Suggested default dimensions in CSS pixels.' },
    ],
  },
  {
    id: 'type-SpecimenFrameOptions',
    symbol: 'SpecimenFrameOptions',
    group: 'preview',
    badge: 'interface',
    importStatement: `import type { SpecimenFrameOptions } from '${PACKAGE_NAME}'`,
    summary: 'Optional second argument to getSpecimenFrameProps(idOrRef, options).',
    definition: `export interface SpecimenFrameOptions {
  /** Enable the specimen's reduced-motion override in addition to OS preferences. */
  forceReducedMotion?: boolean
}`,
  },
  {
    id: 'type-FacetKey',
    symbol: 'FacetKey',
    group: 'taxonomy',
    badge: 'type',
    importStatement: `import type { FacetKey } from '${PACKAGE_NAME}'`,
    summary: 'Union of the four fixed taxonomy facet keys on specimen.facets.',
    definition: `export type FacetKey = ${FACET_KEYS.map((k) => `'${k}'`).join(' | ')}`,
    values: FACET_KEYS,
  },
  {
    id: 'type-SpecimenFacets',
    symbol: 'SpecimenFacets',
    group: 'taxonomy',
    badge: 'interface',
    importStatement: `import type { SpecimenFacets } from '${PACKAGE_NAME}'`,
    summary: 'Required four-axis classification record present on every Specimen.',
    definition: `export interface SpecimenFacets {
  kind: SpecimenKind
  tech: SpecimenTech
  scope: SpecimenScope
  intensity: SpecimenIntensity
}`,
  },
  {
    id: 'type-SpecimenKind',
    symbol: 'SpecimenKind',
    group: 'taxonomy',
    badge: 'type',
    importStatement: `import type { SpecimenKind } from '${PACKAGE_NAME}'`,
    summary: 'Behavioral category of a specimen.',
    definition: `export type SpecimenKind = ${SPECIMEN_KINDS.map((v) => `'${v}'`).join(' | ')}`,
    values: SPECIMEN_KINDS,
  },
  {
    id: 'type-SpecimenTech',
    symbol: 'SpecimenTech',
    group: 'taxonomy',
    badge: 'type',
    importStatement: `import type { SpecimenTech } from '${PACKAGE_NAME}'`,
    summary: 'Implementation footprint: pure CSS or minimal vanilla JavaScript.',
    definition: `export type SpecimenTech = ${SPECIMEN_TECHS.map((v) => `'${v}'`).join(' | ')}`,
    values: SPECIMEN_TECHS,
  },
  {
    id: 'type-SpecimenScope',
    symbol: 'SpecimenScope',
    group: 'taxonomy',
    badge: 'type',
    importStatement: `import type { SpecimenScope } from '${PACKAGE_NAME}'`,
    summary: 'Spatial footprint the motion pattern is designed for.',
    definition: `export type SpecimenScope = ${SPECIMEN_SCOPES.map((v) => `'${v}'`).join(' | ')}`,
    values: SPECIMEN_SCOPES,
  },
  {
    id: 'type-SpecimenIntensity',
    symbol: 'SpecimenIntensity',
    group: 'taxonomy',
    badge: 'type',
    importStatement: `import type { SpecimenIntensity } from '${PACKAGE_NAME}'`,
    summary: 'Visual energy and motion amplitude scale.',
    definition: `export type SpecimenIntensity = ${SPECIMEN_INTENSITIES.map((v) => `'${v}'`).join(' | ')}`,
    values: SPECIMEN_INTENSITIES,
  },
  {
    id: 'type-SpecimenInspiration',
    symbol: 'SpecimenInspiration',
    group: 'inspiration',
    badge: 'interface',
    importStatement: `import type { SpecimenInspiration } from '${PACKAGE_NAME}'`,
    summary: 'Optional franchise and specific-work lineage metadata on a Specimen.',
    definition: `export interface SpecimenInspiration {
  franchise: InspirationFranchiseId
  works?: InspirationWorkId[]
}`,
    fields: [
      { name: 'franchise', type: 'InspirationFranchiseId', description: 'Top-level franchise or medium category (e.g. "persona", "apple", "original").' },
      { name: 'works', type: 'InspirationWorkId[]', optional: true, description: 'Optional specific titles within that franchise (e.g. ["persona-5"]).' },
    ],
  },
  {
    id: 'type-InspirationFranchiseId',
    symbol: 'InspirationFranchiseId',
    group: 'inspiration',
    badge: 'type',
    importStatement: `import type { InspirationFranchiseId } from '${PACKAGE_NAME}'`,
    summary: `Union of all ${INSPIRATION_FRANCHISE_IDS.length} registered franchise and medium identifiers in the inspiration directory.`,
    definition: `export type InspirationFranchiseId =\n  | ${INSPIRATION_FRANCHISE_IDS.map((id) => `'${id}'`).join('\n  | ')}`,
    values: INSPIRATION_FRANCHISE_IDS,
  },
  {
    id: 'type-InspirationWorkId',
    symbol: 'InspirationWorkId',
    group: 'inspiration',
    badge: 'type',
    importStatement: `import type { InspirationWorkId } from '${PACKAGE_NAME}'`,
    summary: `Union of all ${ALL_INSPIRATION_WORKS.length} specific work identifiers nested under franchises in the inspiration directory.`,
    definition: `export type InspirationWorkId =\n  | ${ALL_INSPIRATION_WORKS.map((id) => `'${id}'`).join('\n  | ')}`,
    values: ALL_INSPIRATION_WORKS,
  },
  ...KIT_TYPES,
]

export const ALL_IMPORT_INDEX: readonly ImportIndexEntry[] = [
  ...RUNTIME_EXPORTS.map((item) => ({
    id: item.id,
    symbol: item.symbol,
    from: item.from,
    category: 'runtime' as const,
    badge: item.badge,
    summary: item.summary,
    importStatement: item.importStatement,
  })),
  {
    id: 'subpath-imports',
    symbol: 'default (Specimen)',
    from: `${PACKAGE_NAME}/specimens/<slug>`,
    category: 'subpath',
    badge: 'default',
    summary:
      'Direct per-slug metadata entry. Import a single known specimen without pulling in the full catalogue array.',
    importStatement: `import blink from '${PACKAGE_NAME}/specimens/blink-selection'`,
  },
  {
    id: 'subpath-specimens',
    symbol: 'specimens entry',
    from: `${PACKAGE_NAME}/specimens`,
    category: 'subpath',
    badge: 'const',
    summary:
      'React-free catalogue API: getSpecimen, specimens, resolvePayload, resolveSpecimen, and getSpecimenFrameProps.',
    importStatement: `import { getSpecimen, specimens } from '${PACKAGE_NAME}/specimens'`,
  },
  {
    id: 'subpath-styles',
    symbol: 'styles.css',
    from: `${PACKAGE_NAME}/styles.css`,
    category: 'subpath',
    badge: 'stylesheet',
    summary:
      'Component stylesheet. Import it once after Tailwind v4, or on its own in an app that does not use Tailwind.',
    importStatement: `import '${PACKAGE_NAME}/styles.css'`,
  },
  {
    id: 'subpath-catalog',
    symbol: 'getSpecimenPrompt',
    from: `${PACKAGE_NAME}/catalog`,
    category: 'subpath',
    badge: 'function',
    summary:
      'React-free Node API for the bundled catalogue: listSpecimens, searchSpecimens, getCatalogSpecimen, getSpecimenRecord, getSpecimenPrompt, getSpecimenSource, and readCatalogIndex. Reading one specimen does not load the other records.',
    importStatement: `import { getSpecimenPrompt, searchSpecimens } from '${PACKAGE_NAME}/catalog'`,
  },
  {
    id: 'subpath-catalog-index',
    symbol: 'catalog/index.json',
    from: `${PACKAGE_NAME}/catalog/index.json`,
    category: 'subpath',
    badge: 'const',
    summary:
      'Search index shipped as a file: id, ref, title, blurb, tags, facets, inspiredBy, deps, and motion for every specimen. No HTML, CSS, or prompts.',
    importStatement: `node_modules/${PACKAGE_NAME}/catalog/index.json`,
    copyLabel: 'Copy path',
  },
  {
    id: 'subpath-catalog-specimen',
    symbol: 'catalog/specimens/<slug>',
    from: `${PACKAGE_NAME}/catalog/specimens/<slug>`,
    category: 'subpath',
    badge: 'const',
    summary:
      'One specimen as JSON (metadata, source, spec, contract, and prompts) or Markdown (the adapt prompt and the recreate prompt, which include the source). Open specimens/<slug>.json or .md.',
    importStatement: `node_modules/${PACKAGE_NAME}/catalog/specimens/ki-charge-meter.md`,
    copyLabel: 'Copy path',
  },
  ...TYPE_EXPORTS.map((item) => ({
    id: item.id,
    symbol: item.symbol,
    from: PACKAGE_NAME,
    category: 'type' as const,
    badge: item.badge,
    summary: item.summary,
    importStatement: item.importStatement,
  })),
]

export const RECIPE_TABS: readonly RecipeTab[] = [
  {
    id: 'react',
    label: 'React',
    filename: 'SpecimenPreview.tsx',
    summary:
      'Load frame props in a route loader, server component, or effect, then spread them directly onto an <iframe>. No React provider or stylesheet required.',
    code: `import { useEffect, useState } from 'react'
import { getSpecimenFrameProps, type SpecimenFrameProps } from '${PACKAGE_NAME}'

export function SpecimenPreview({ id }: { id: string }) {
  const [preview, setPreview] = useState<SpecimenFrameProps>()

  useEffect(() => {
    let active = true
    void getSpecimenFrameProps(id).then((props) => {
      if (active) setPreview(props)
    })
    return () => {
      active = false
    }
  }, [id])

  if (!preview) return <p>Preview unavailable.</p>
  return <iframe {...preview} loading="lazy" style={{ maxWidth: '100%', border: 0 }} />
}`,
    note: 'Keep sandbox at "allow-scripts" only. Never add allow-same-origin.',
  },
  {
    id: 'vanilla',
    label: 'Vanilla DOM',
    filename: 'embed.js',
    summary:
      'Mount a sandboxed iframe in any bundled browser app without a framework.',
    code: `import { getSpecimenFrameProps } from '${PACKAGE_NAME}'

const props = await getSpecimenFrameProps('SPX-2950')
if (props) {
  const frame = document.createElement('iframe')
  frame.title = props.title
  frame.setAttribute('sandbox', props.sandbox)
  frame.width = String(props.width)
  frame.height = String(props.height)
  frame.srcdoc = props.srcDoc
  document.body.append(frame)
}`,
    note: 'Site CSP or Trusted Types policies may restrict srcdoc or inline scripts; adapt the pattern natively rather than loosening CSP.',
  },
  {
    id: 'subpath',
    label: 'Direct Subpath',
    filename: 'inspect.mjs',
    summary:
      'Import a single specimen directly by its exact slug to avoid bundling the full catalogue metadata array.',
    code: `import blink from '${PACKAGE_NAME}/specimens/blink-selection'

const payload = await blink.loadPayload()
console.log(blink.ref, blink.title)
console.log(payload.spec)
console.dir(payload.contract, { depth: null })
console.log(payload.integration ?? blink.integration ?? [])`,
    note: 'Use static string literals for subpath imports so bundlers can resolve them. Subpaths accept exact slugs, not SPX refs.',
  },
  {
    id: 'node',
    label: 'Node ESM',
    filename: 'find.mjs',
    summary:
      'Search titles, blurbs, facets, and tags in Node (>= 22.12) without loading any specimen payloads.',
    code: `import { specimens } from '${PACKAGE_NAME}'

const candidates = specimens
  .filter(
    ({ facets, title, blurb, tags }) =>
      facets.kind === 'interaction' &&
      [title, blurb, ...tags].join(' ').toLowerCase().includes('selection'),
  )
  .slice(0, 5)
  .map(({ id, ref, title, motion }) => ({
    id,
    ref,
    title,
    reducedMotion: motion.respectsReducedMotion,
  }))

console.table(candidates)`,
    note: 'Metadata imports never execute specimen JavaScript.',
  },
  {
    id: 'agent',
    label: 'Agent Prompt',
    filename: 'prompt.txt',
    summary:
      'Hand a coding agent a concrete task backed by the installed package’s llms.txt, API reference, and real specimens.',
    code: `Use @hum2a/playground as a reference for [interaction or screen] in [existing app/framework].
Read node_modules/@hum2a/playground/llms.txt and its API reference.
Find at most three real specimens from the installed catalogue and report their exact slugs and SPX references.
Read the best candidate's spec, contract, and acceptance notes.
[Embed it unchanged / adapt the behavior natively].
For an embed, keep sandbox="allow-scripts" only. For native UI, connect it to real app state, reuse the app's tokens and semantics, and preserve the behavior rather than copying franchise branding.
Verify the working screen on mobile, with keyboard input, and with reduced motion.`,
    note: 'Point coding agents at node_modules/@hum2a/playground/llms.txt as a file path, not a JS import.',
  },
]

export const TYPE_GROUPS = [
  {
    id: 'core',
    label: 'Core Data Models',
    description: 'Catalogue metadata, lazy payloads, and hydrated specimen records.',
  },
  {
    id: 'preview',
    label: 'Iframe Preview',
    description: 'Options and sandboxed attribute shapes for getSpecimenFrameProps().',
  },
  {
    id: 'taxonomy',
    label: 'Taxonomy & Facets',
    description: 'Fixed four-axis classification unions shared across every specimen.',
  },
  {
    id: 'inspiration',
    label: 'Inspiration Lineage',
    description: 'Franchise and specific-work identifiers from the inspiration directory.',
  },
  {
    id: 'kit',
    label: 'UI kit',
    description: 'Prop and variant types for the React components.',
  },
] as const
