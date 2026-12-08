import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { access, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'
import { build, preview } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))
const temp = await mkdtemp(join(tmpdir(), 'playground-consumer-'))
const npm = process.env.npm_execpath
assert(npm, 'Run this script with npm run test:package')
const run = (args, cwd = temp) =>
  execFileSync(process.execPath, args, { cwd, encoding: 'utf8' })

let browser
let server
try {
  const [pack] = JSON.parse(
    run([npm, 'pack', './packages/playground', '--pack-destination', temp, '--json'], root),
  )
  // Install the exact artifact in a clean consumer. No source imports or workspaces.
  await writeFile(join(temp, 'package.json'), '{"private":true,"type":"module"}\n')
  run([npm, 'install', '--ignore-scripts', '--offline', '--no-audit', '--no-fund', '--no-save', './' + pack.filename])
  assert.equal(pack.name, '@hum2a/playground')
  assert(pack.files.some(({ path }) => path === 'dist/index.js'))
  assert(pack.files.some(({ path }) => path === 'dist/types/package/index.d.ts'))
  assert(pack.files.some(({ path }) => path.startsWith('dist/chunks/')))
  const docs = ['README.md', 'llms.txt', 'docs/api.md', 'docs/recipes.md']
  for (const doc of docs) {
    assert(pack.files.some(({ path }) => path === doc), `Missing package documentation: ${doc}`)
  }
  assert(pack.files.every(({ path }) =>
    [...docs, 'package.json', 'CHANGELOG.md', 'LICENSE', 'LICENSE.md'].includes(path) ||
    /^dist\/(?:index\.js|(?:chunks|specimens)\/[\w-]+\.js|types\/.+\.d\.ts)$/.test(path),
  ), 'Only built modules, types and package documentation should ship')
  assert(pack.size < 8_000_000, 'Packed size exceeds 8 MB; review unusually large additions')

  const installed = join(temp, 'node_modules', '@hum2a', 'playground')
  const recipes = await readFile(join(installed, 'docs/recipes.md'), 'utf8')
  for (const doc of docs) {
    const path = join(installed, doc)
    const markdown = await readFile(path, 'utf8')
    for (const [, target] of markdown.matchAll(/\[[^\[\]\n]+\]\(([^)\s]+)\)/g)) {
      if (/^[a-z]+:|^#/.test(target)) continue
      await access(resolve(dirname(path), target.split('#')[0]))
    }
  }
  const snippets = (marker) =>
    [...recipes.matchAll(new RegExp('^```js ' + marker + '\\r?\\n([\\s\\S]*?)^```', 'gm'))]
      .map((match) => match[1])
  const nodeSnippets = snippets('node-smoke')
  assert.equal(nodeSnippets.length, 2, 'Expected discovery and inspection recipes')
  assert.match(run(['--input-type=module', '-e', nodeSnippets[0]]), /SPX-/)
  assert.match(run(['--input-type=module', '-e', nodeSnippets[1]]), /SPX-2950/)
  const browserSnippets = snippets('browser-smoke')
  assert.equal(browserSnippets.length, 1, 'Expected one standalone browser recipe')

  const nodeTest = `
    import assert from 'node:assert/strict';
    import { getSpecimen, specimens, resolvePayload, resolveSpecimen, getSpecimenFrameProps } from '@hum2a/playground';
    assert.ok(specimens.length > 0);
    const original = getSpecimen('blink-selection');
    assert.equal(original, getSpecimen(' spx-2950 '));
    assert.equal(getSpecimen('absolutely-missing'), undefined);
    assert.equal(await getSpecimenFrameProps('absolutely-missing'), undefined);
    assert.equal((await resolveSpecimen(original)).id, original.id);
    assert.equal((await resolveSpecimen(original)).loadPayload, undefined);
    for (const specimen of specimens) {
      assert.equal(getSpecimen(specimen.id), specimen);
      assert.equal(getSpecimen(specimen.ref), specimen);
      const { default: single } = await import('@hum2a/playground/specimens/' + specimen.id);
      assert.equal(single, specimen);
      const output = await resolvePayload(specimen);
      assert.match(output.files.html, /\\S/, specimen.ref + ' has no HTML');
      assert.equal(typeof output.files.css, 'string', specimen.ref + ' has no CSS string');
      assert.match(output.spec, /\\S/, specimen.ref + ' has no spec');
      assert.ok(output.contract, specimen.ref + ' has no contract');
    }
    const frame = await getSpecimenFrameProps(original.id, {forceReducedMotion:true});
    assert.equal(frame.sandbox, 'allow-scripts');
    assert.match(frame.srcDoc, /data-force-reduced-motion="true"/);
    assert.match(frame.srcDoc, /data-blink-selection/);
    console.log('Loaded ' + specimens.length + ' packaged specimen payloads in Node.');
  `
  console.log(run(['--input-type=module', '-e', nodeTest]).trim())

  await writeFile(join(temp, 'consumer.ts'), `
    import { getSpecimen, resolvePayload, getSpecimenFrameProps } from '@hum2a/playground'
    import single from '@hum2a/playground/specimens/blink-selection'
    import type { Specimen, SpecimenFrameProps, SpecimenPayload } from '@hum2a/playground'
    const singleSpecimen: Specimen = single
    await singleSpecimen.loadPayload()
    const specimen: Specimen | undefined = getSpecimen('blink-selection')
    if (specimen) {
      const payload: SpecimenPayload = await resolvePayload(specimen)
      const frame: SpecimenFrameProps | undefined = await getSpecimenFrameProps(specimen.ref)
      console.log(payload.files.css, frame?.sandbox)
    }
  `)
  for (const [module, resolution] of [['NodeNext', 'NodeNext'], ['ESNext', 'Bundler']]) {
    run([
      join(root, 'node_modules/typescript/bin/tsc'), '--strict', '--noEmit',
      '--lib', 'ES2022,DOM', '--module', module, '--moduleResolution', resolution, 'consumer.ts',
    ])
  }

  await writeFile(join(temp, 'index.html'), '<!doctype html><html lang="en"><meta charset="utf-8"><body><script type="module" src="/main.js"></script></body></html>')
  await writeFile(join(temp, 'main.js'), browserSnippets[0])
  await build({ root: temp, configFile: false, logLevel: 'warn', build: { chunkSizeWarningLimit: 800 } })
  server = await preview({ root: temp, configFile: false, preview: { host: '127.0.0.1', port: 0 } })
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH })
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  const address = server.httpServer.address()
  await page.goto(`http://127.0.0.1:${address.port}`)
  const iframe = page.locator('iframe')
  assert.equal(await iframe.getAttribute('sandbox'), 'allow-scripts')
  const frame = page.frameLocator('iframe')
  assert.equal(await frame.getByRole('option', { name: '02' }).getAttribute('aria-selected'), 'true')
  await frame.getByRole('button', { name: 'SELECT 08' }).click()
  assert.equal(await frame.getByRole('option', { name: '08' }).getAttribute('aria-selected'), 'true')
  assert.equal(await frame.locator('.bsl__grid').evaluate((node) => getComputedStyle(node).display), 'grid')
  assert.equal(await iframe.evaluate((node) => node.contentDocument === null), true)
  assert.deepEqual(errors, [])
  console.log(`Verified npm tarball (${Math.round(pack.size / 1024)} KiB), TypeScript imports, packaged documentation and its Node and Chromium examples.`)
} finally {
  try {
    await browser?.close()
  } finally {
    try {
      if (server) await new Promise((resolve) => server.httpServer.close(resolve))
    } finally {
      await rm(temp, { recursive: true, force: true })
    }
  }
}
