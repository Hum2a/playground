// Generates packages/playground/catalog and llms-full.txt from the built specimen modules.
// Run after `vite build --config vite.package.config.ts`.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { buildAdaptPrompt } from '../src/package/adaptPrompt.ts'
import { renderSpecimenMarkdown } from '../src/package/catalogQuery.ts'
import { buildPrompt } from '../src/prompt/buildPrompt.ts'
import { checkCatalog } from './check-catalog.mjs'

const root = resolve(import.meta.dirname, '..')
const orderSource = readFileSync(join(root, 'src/specimens/registry/order.ts'), 'utf8')
const order = [...orderSource.matchAll(/^\s+'([^']+)',/gm)].map((match) => match[1])
if (order.length === 0) throw new Error('specimen order is empty')

const pkg = JSON.parse(readFileSync(join(root, 'packages/playground/package.json'), 'utf8'))
const catalogDir = join(root, 'packages/playground/catalog')
const specimenDir = join(catalogDir, 'specimens')
rmSync(catalogDir, { recursive: true, force: true })
mkdirSync(specimenDir, { recursive: true })

async function loadSpecimen(id) {
  const file = join(root, 'packages/playground/dist/specimens', `${id}.js`)
  const loaded = await import(pathToFileURL(file).href)
  const specimen = loaded.default
  if (!specimen || specimen.id !== id) {
    throw new Error(`Built module for ${id} did not default-export that specimen`)
  }
  const payload = await specimen.loadPayload()
  const { loadPayload: _drop, ...meta } = specimen
  return { ...meta, ...payload }
}

async function mapPool(items, limit, task) {
  const results = new Array(items.length)
  let cursor = 0
  async function worker() {
    for (;;) {
      const index = cursor++
      if (index >= items.length) return
      results[index] = await task(items[index], index)
    }
  }
  await Promise.all(Array.from({ length: limit }, () => worker()))
  return results
}

const missingPrompts = []
const summaries = await mapPool(order, 16, async (id) => {
  const record = await loadSpecimen(id)
  const prompts = {
    full: buildPrompt(record, 'full'),
    adapt: buildAdaptPrompt(record),
  }
  if (!prompts.full.includes(record.ref) || !prompts.full.trim() || !prompts.adapt.trim()) {
    missingPrompts.push(id)
  }
  if (!record.files?.html?.trim() || typeof record.files.css !== 'string') {
    missingPrompts.push(id)
  }
  const stored = { ...record, prompts }
  writeFileSync(join(specimenDir, `${id}.json`), JSON.stringify(stored))
  writeFileSync(join(specimenDir, `${id}.md`), renderSpecimenMarkdown(stored))
  const { width, height, background, label } = record.preview
  return {
    id: record.id,
    ref: record.ref,
    title: record.title,
    blurb: record.blurb,
    origin: record.origin,
    facets: record.facets,
    ...(record.inspiredBy ? { inspiredBy: record.inspiredBy } : {}),
    tags: record.tags,
    deps: record.deps,
    motion: record.motion,
    preview: { width, height, background, label },
  }
})

if (missingPrompts.length > 0) {
  throw new Error(`Specimens missing a prompt or source: ${missingPrompts.join(', ')}`)
}

const index = {
  name: pkg.name,
  version: pkg.version,
  description:
    'Search index for the specimen catalogue. One specimen’s metadata, source, spec, contract, recreate prompt, and adapt prompt are in specimens/<id>.json. The same prompts are in specimens/<id>.md. Read one file; do not load the whole directory to use one specimen.',
  specimens: summaries,
}
writeFileSync(join(catalogDir, 'index.json'), JSON.stringify(index))

const lines = [
  '# @hum2a/playground catalogue',
  '',
  `> ${summaries.length} specimens shipped with ${pkg.name}@${pkg.version}. This file is a listing. The recreate prompt and the source for one specimen are in \`catalog/specimens/<slug>.md\` and \`catalog/specimens/<slug>.json\`.`,
  '',
  '## For coding agents',
  '',
  '1. Search `catalog/index.json` (`specimens[]`: id, ref, title, blurb, tags, facets, inspiredBy).',
  '2. Open `catalog/specimens/<slug>.md` for the adapt prompt and the exact recreate prompt, including HTML, CSS, and JS.',
  '3. Or import `@hum2a/playground/catalog` and call `searchSpecimens`, `getSpecimenPrompt(slug)`, or `getSpecimenSource(slug)`. That entry does not import React and does not load every specimen to read one.',
  '4. Embed with `SpecimenEmbed` or `getSpecimenFrameProps` (`sandbox="allow-scripts"` only), or port the source into host components. Keep franchise branding out of product UI.',
  '5. Per-slug metadata without the prompt file: `@hum2a/playground/specimens/<slug>`.',
  '',
  '## Specimens',
  '',
  ...summaries.map(
    (specimen) =>
      `- ${specimen.ref} \`${specimen.id}\` — ${specimen.title}. ${specimen.blurb}`,
  ),
  '',
]
writeFileSync(join(root, 'packages/playground/llms-full.txt'), lines.join('\n'))

const report = checkCatalog(root)
const bytes = report.bytes
console.log(
  `Catalogued ${summaries.length} specimens (${(bytes / 1024 / 1024).toFixed(1)} MiB uncompressed) from ${basename(dirname(catalogDir))}.`,
)
