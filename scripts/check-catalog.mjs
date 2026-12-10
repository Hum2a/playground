// Confirms the generated catalogue matches specimen source files and every prompt is present.
import assert from 'node:assert/strict'
import { globSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'

export function checkCatalog(root = resolve(import.meta.dirname, '..')) {
  const order = [
    ...readFileSync(join(root, 'src/specimens/registry/order.ts'), 'utf8').matchAll(
      /^\s+'([^']+)',/gm,
    ),
  ].map((match) => match[1])
  const folders = new Map()
  for (const entry of globSync('src/specimens/library/*/*/entry.ts', { cwd: root })) {
    folders.set(basename(dirname(entry)), join(root, dirname(entry)))
  }

  const catalogDir = join(root, 'packages/playground/catalog')
  const specimenDir = join(catalogDir, 'specimens')
  const index = JSON.parse(readFileSync(join(catalogDir, 'index.json'), 'utf8'))
  assert.deepEqual(
    index.specimens.map((specimen) => specimen.id),
    order,
    'catalog/index.json drifted from registry/order.ts',
  )

  const files = readdirSync(specimenDir)
  const expected = new Set(order.flatMap((id) => [`${id}.json`, `${id}.md`]))
  assert.deepStrictEqual(new Set(files), expected, 'catalog/specimens has extra or missing files')

  const missingPrompts = []
  for (const id of order) {
    const folder = folders.get(id)
    assert.ok(folder, `No library folder for ${id}`)
    const record = JSON.parse(readFileSync(join(specimenDir, `${id}.json`), 'utf8'))
    const markdown = readFileSync(join(specimenDir, `${id}.md`), 'utf8')
    assert.equal(record.id, id)
    assert.equal(record.files.html, readFileSync(join(folder, 'demo.html'), 'utf8'), `${id} html`)
    assert.equal(record.files.css, readFileSync(join(folder, 'demo.css'), 'utf8'), `${id} css`)
    const jsPath = join(folder, 'demo.js')
    let js = ''
    try {
      js = readFileSync(jsPath, 'utf8')
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error
    }
    if (js.trim()) assert.equal(record.files.js, js, `${id} js`)
    else assert.ok(!record.files.js?.trim(), `${id} should not invent JS`)
    assert.equal(record.spec, readFileSync(join(folder, 'spec.md'), 'utf8'), `${id} spec`)
    assert.deepEqual(
      record.contract,
      JSON.parse(readFileSync(join(folder, 'contract.json'), 'utf8')),
      `${id} contract`,
    )
    const promptOk =
      typeof record.prompts?.full === 'string' &&
      record.prompts.full.includes(`# Recreate: ${record.title} (${record.ref})`) &&
      record.prompts.full.includes(record.files.html.trim().slice(0, 40)) &&
      typeof record.prompts?.adapt === 'string' &&
      record.prompts.adapt.includes(`# Adapt: ${record.title} (${record.ref})`) &&
      markdown.includes(record.prompts.adapt.trim()) &&
      markdown.includes(record.prompts.full.trim())
    if (!promptOk) missingPrompts.push(`${record.ref} ${id}`)
  }

  if (missingPrompts.length > 0) {
    throw new Error(`Specimens missing a usable prompt:\n${missingPrompts.join('\n')}`)
  }

  const listing = readFileSync(join(root, 'packages/playground/llms-full.txt'), 'utf8')
  assert.match(listing, new RegExp(`${order.length} specimens`))
  assert.match(listing, new RegExp(order[0]))

  let bytes = statSync(join(catalogDir, 'index.json')).size + statSync(join(root, 'packages/playground/llms-full.txt')).size
  for (const file of files) bytes += statSync(join(specimenDir, file)).size
  return { count: order.length, bytes, missingPrompts }
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)
if (isMain) {
  const report = checkCatalog()
  console.log(
    `Catalogue matches source (${report.count} specimens, ${(report.bytes / 1024 / 1024).toFixed(1)} MiB).`,
  )
}
