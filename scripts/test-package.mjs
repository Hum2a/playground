import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { access, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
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
const previews = new Set()
function trackPreview(previewServer) {
  previews.add(previewServer)
  return previewServer
}
async function closePreview(previewServer) {
  if (!previewServer || !previews.delete(previewServer)) return
  await new Promise((resolve) => previewServer.httpServer.close(resolve))
}
try {
  const [pack] = JSON.parse(
    run([npm, 'pack', './packages/playground', '--pack-destination', temp, '--json'], root),
  )
  // Install the exact artifact in a clean consumer. No source imports or workspaces.
  await writeFile(
    join(temp, 'package.json'),
    JSON.stringify({
      private: true,
      type: 'module',
      dependencies: { '@hum2a/playground': `file:${pack.filename}` },
    }) + '\n',
  )
  // legacy-peer-deps: the React peer is linked below, not installed from the registry.
  run([npm, 'install', '--ignore-scripts', '--offline', '--no-audit', '--no-fund', '--legacy-peer-deps'])
  // Point at the repo's React. A fresh npm cache does not always contain it for --offline.
  await mkdir(join(temp, 'node_modules/@types'), { recursive: true })
  for (const name of ['react', 'react-dom', 'csstype', '@types/react', '@types/react-dom']) {
    await symlink(join(root, 'node_modules', name), join(temp, 'node_modules', name))
  }
  assert.equal(pack.name, '@hum2a/playground')
  assert(pack.files.some(({ path }) => path === 'dist/index.js'))
  assert(pack.files.some(({ path }) => path === 'dist/specimens.js'))
  assert(pack.files.some(({ path }) => path === 'styles.css'))
  assert(pack.files.some(({ path }) => path === 'dist/styles.css'))
  assert(pack.files.some(({ path }) => path === 'dist/types/package/index.d.ts'))
  assert(pack.files.some(({ path }) => path === 'dist/types/package/catalog.d.ts'))
  assert(pack.files.some(({ path }) => path === 'dist/catalog.js'))
  assert(pack.files.some(({ path }) => path === 'catalog/index.json'))
  assert(pack.files.some(({ path }) => path === 'bin/playground.mjs'))
  assert(pack.files.some(({ path }) => path.startsWith('dist/chunks/')))
  const docs = ['README.md', 'llms.txt', 'llms-full.txt', 'docs/api.md', 'docs/recipes.md']
  for (const doc of docs) {
    assert(pack.files.some(({ path }) => path === doc), `Missing package documentation: ${doc}`)
  }
  const allowed = (path) =>
    [...docs, 'package.json', 'CHANGELOG.md', 'LICENSE', 'LICENSE.md', 'styles.css', 'bin/playground.mjs', 'catalog/index.json'].includes(path) ||
    /^catalog\/specimens\/[a-z0-9-]+\.(json|md)$/.test(path) ||
    /^dist\/(?:index\.js|specimens\.js|catalog\.js|styles\.css|(?:chunks|specimens)\/[\w.-]+\.js|types\/.+\.d\.ts)$/.test(path)
  const unexpected = pack.files.map(({ path }) => path).filter((path) => !allowed(path))
  assert.deepEqual(unexpected, [], 'Unexpected files in the package tarball')
  assert(pack.size < 10_000_000, `Packed size ${pack.size} exceeds 10 MB`)

  const installed = join(temp, 'node_modules', '@hum2a', 'playground')
  const recipes = await readFile(join(installed, 'docs/recipes.md'), 'utf8')
  for (const doc of docs) {
    const path = join(installed, doc)
    const markdown = await readFile(path, 'utf8')
    for (const [, target] of markdown.matchAll(/\[[^[\]\n]+\]\(([^)\s]+)\)/g)) {
      if (/^[a-z]+:|^#/.test(target)) continue
      await access(resolve(dirname(path), target.split('#')[0]))
    }
  }
  const snippets = (marker) =>
    [...recipes.matchAll(new RegExp('^```js ' + marker + '\\r?\\n([\\s\\S]*?)^```', 'gm'))]
      .map((match) => match[1])
  const nodeSnippets = snippets('node-smoke')
  assert.equal(nodeSnippets.length, 3, 'Expected discovery, inspection, and catalogue prompt recipes')
  assert.match(run(['--input-type=module', '-e', nodeSnippets[0]]), /SPX-/)
  assert.match(run(['--input-type=module', '-e', nodeSnippets[1]]), /SPX-2950/)
  assert.match(run(['--input-type=module', '-e', nodeSnippets[2]]), /SPX-/)
  const cli = join(installed, 'bin/playground.mjs')
  assert.match(run([cli, 'specimen', 'prompt', 'SPX-966']), /# Recreate: Ki Charge Meter/)
  assert.match(run([cli, 'specimen', 'prompt', 'ki-charge-meter', '--adapt']), /# Adapt: Ki Charge Meter/)
  assert.match(run([cli, 'specimen', 'search', 'ki charge']), /ki-charge-meter/)
  const copied = join(temp, 'copied-specimen')
  run([cli, 'specimen', 'copy', 'ki-charge-meter', copied])
  assert.match(await readFile(join(copied, 'ADAPT.md'), 'utf8'), /# Adapt: Ki Charge Meter/)
  assert.match(await readFile(join(copied, 'PROMPT.md'), 'utf8'), /# Recreate: Ki Charge Meter/)
  assert.match(await readFile(join(copied, 'demo.html'), 'utf8'), /\S/)
  const catalogJs = await readFile(join(installed, 'dist/catalog.js'))
  assert.match(catalogJs.toString(), /node:fs/)
  assert(catalogJs.length < 80_000, `catalog.js is ${catalogJs.length} bytes; it should not inline specimen source`)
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
    import { getSpecimenPrompt, searchSpecimens, type CatalogSummary } from '@hum2a/playground/catalog'
    const hit: CatalogSummary | undefined = searchSpecimens('charge')[0]
    const adapt: string | undefined = getSpecimenPrompt('SPX-966', 'adapt')
    console.log(hit?.id, adapt)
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
  server = trackPreview(await preview({ root: temp, configFile: false, preview: { host: '127.0.0.1', port: 0 } }))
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
  const reactImport = /(?:from\s*|import\s*\(?\s*)["']react(?:\/[^"']*)?["']/
  const collect = async (entry) => {
    const seen = new Set()
    const files = []
    const walk = async (file) => {
      if (seen.has(file)) return
      seen.add(file)
      const text = await readFile(file, 'utf8')
      files.push(text)
      for (const match of text.matchAll(/(?:from|import)\s*["'](\.[^"']+)["']/g)) {
        let next = resolve(dirname(file), match[1])
        if (!next.endsWith('.js')) next += '.js'
        await walk(next)
      }
    }
    await walk(entry)
    return files
  }
  const shippedCss = await readFile(join(installed, 'styles.css'), 'utf8')
  assert.match(shippedCss, /@layer components/)
  assert.match(shippedCss, /prefers-reduced-motion:\s*reduce/)
  assert.match(shippedCss, /data-force-reduced-motion/)
  assert.match(shippedCss, /animation:\s*none/)

  const indexGraph = await collect(join(installed, 'dist/index.js'))
  const dataGraph = await collect(join(installed, 'dist/specimens.js'))
  assert(indexGraph.some((file) => reactImport.test(file)), 'Component entry should import React')
  assert(!indexGraph.some((file) => file.includes('REACT_ELEMENT_TYPE')), 'React must stay external')
  assert(!dataGraph.some((file) => reactImport.test(file)), 'specimens entry should not import React')

  await writeFile(join(temp, 'consumer-ui.tsx'), `
    import {
      Button,
      Card,
      Meter,
      PlaygroundRoot,
      Tabs,
      type ButtonProps,
      type PlaygroundCursor,
      type TabsTransition,
    } from '@hum2a/playground'
    const props: ButtonProps = { children: 'Charge', variant: 'charge' }
    const cursor: PlaygroundCursor = 'target'
    const transition: TabsTransition = 'gooey'
    export const view = (
      <PlaygroundRoot cursor={cursor}>
        <Button {...props} />
        <Tabs label="Loadout" transition={transition} items={[{ id: 'a', label: 'Gear', panel: 'Pack' }]} />
      </PlaygroundRoot>
    )
    export const card = <Card title="Party"><Meter label="HP" value={40} max={100} variant="health" /></Card>
  `)
  run([
    join(root, 'node_modules/typescript/bin/tsc'), '--strict', '--noEmit', '--jsx', 'react-jsx',
    '--lib', 'ES2022,DOM', '--module', 'ESNext', '--moduleResolution', 'Bundler', 'consumer-ui.tsx',
  ])

  const plain = join(temp, 'plain')
  await mkdir(plain)
  await writeFile(join(plain, 'index.html'), '<!doctype html><html lang="en"><meta charset="utf-8"><body><div id="root"></div><script type="module" src="/main.js"></script></body></html>')
  await writeFile(join(plain, 'main.js'), `
    import React from 'react'
    import { createRoot } from 'react-dom/client'
    import { Button, Card, Dialogue, Meter, PlaygroundRoot, SelectList, Tabs } from '@hum2a/playground'
    import '@hum2a/playground/styles.css'
    createRoot(document.getElementById('root')).render(
      React.createElement(PlaygroundRoot, { cursor: 'target' },
        React.createElement(Card, { title: 'Party', eyebrow: 'Slot 01', variant: 'ticket' },
          React.createElement(Dialogue, { speaker: 'Guide' }, 'Hold the line.'),
          React.createElement(Meter, { label: 'HP', value: 40, max: 100, variant: 'health' }),
          React.createElement(Button, { variant: 'charge' }, 'Charge'),
          React.createElement(SelectList, {
            label: 'Target',
            options: [{ value: 'a', label: 'Scout' }, { value: 'b', label: 'Ace' }],
          }),
          React.createElement(Tabs, {
            label: 'Loadout',
            transition: 'gooey',
            items: [
              { id: 'gear', label: 'Gear', panel: 'Pack' },
              { id: 'map', label: 'Map', panel: 'Route' },
            ],
          }),
        ),
      ),
    )
  `)
  await build({ root: plain, configFile: false, logLevel: 'warn' })
  const plainServer = trackPreview(await preview({ root: plain, configFile: false, preview: { host: '127.0.0.1', port: 0 } }))
  const plainPage = await browser.newPage({ reducedMotion: 'reduce' })
  const plainErrors = []
  plainPage.on('pageerror', (error) => plainErrors.push(error.message))
  const plainAddress = plainServer.httpServer.address()
  await plainPage.goto(`http://127.0.0.1:${plainAddress.port}`)
  await plainPage.getByRole('button', { name: 'Charge' }).waitFor()
  const charge = plainPage.getByRole('button', { name: 'Charge' })
  const background = await charge.evaluate((node) => getComputedStyle(node).backgroundColor)
  assert.notEqual(background, 'rgba(0, 0, 0, 0)', 'Button should paint without Tailwind')
  await plainPage.getByRole('option', { name: /Scout/ }).click()
  assert.equal(await plainPage.getByRole('option', { name: /Scout/ }).getAttribute('aria-selected'), 'true')
  assert.deepEqual(plainErrors, [])
  await plainPage.close()
  await closePreview(plainServer)

  run([
    npm, 'install', '--ignore-scripts', '--no-audit', '--no-fund', '--legacy-peer-deps',
    'tailwindcss@4', '@tailwindcss/vite@4',
  ])
  // A second install can prune symlinked peers that are not listed in package.json.
  for (const name of ['react', 'react-dom', 'csstype', '@types/react', '@types/react-dom', 'vite']) {
    await rm(join(temp, 'node_modules', name), { force: true })
    await symlink(join(root, 'node_modules', name), join(temp, 'node_modules', name))
  }
  const { createRequire } = await import('node:module')
  const { pathToFileURL } = await import('node:url')
  const require = createRequire(join(temp, 'package.json'))
  const tailwindEntry = require.resolve('@tailwindcss/vite')
  const tailwind = (await import(pathToFileURL(tailwindEntry).href)).default
  const tw = join(temp, 'tw')
  await mkdir(tw)
  await symlink(join(temp, 'node_modules'), join(tw, 'node_modules'))
  await writeFile(join(tw, 'index.html'), '<!doctype html><html lang="en"><meta charset="utf-8"><body><div id="root"></div><script type="module" src="/main.js"></script></body></html>')
  await writeFile(join(tw, 'app.css'), '@import "tailwindcss";\n@import "@hum2a/playground/styles.css";\n')
  await writeFile(join(tw, 'main.js'), `
    import React from 'react'
    import { createRoot } from 'react-dom/client'
    import { Button } from '@hum2a/playground'
    import './app.css'
    createRoot(document.getElementById('root')).render(
      React.createElement('main', { className: 'p-6' },
        React.createElement(Button, { variant: 'solid' }, 'Deal'),
      ),
    )
  `)
  await build({ root: tw, configFile: false, logLevel: 'warn', plugins: [tailwind()] })
  const twServer = trackPreview(await preview({ root: tw, configFile: false, preview: { host: '127.0.0.1', port: 0 } }))
  const twPage = await browser.newPage()
  const twErrors = []
  twPage.on('pageerror', (error) => twErrors.push(error.message))
  const twAddress = twServer.httpServer.address()
  await twPage.goto(`http://127.0.0.1:${twAddress.port}`)
  const deal = twPage.getByRole('button', { name: 'Deal' })
  await deal.waitFor()
  const dealBackground = await deal.evaluate((node) => getComputedStyle(node).backgroundColor)
  const pad = await twPage.locator('main').evaluate((node) => getComputedStyle(node).paddingTop)
  assert.notEqual(dealBackground, 'rgba(0, 0, 0, 0)', 'Button should paint under Tailwind preflight')
  assert.notEqual(pad, '0px', 'Tailwind utility should still apply')
  assert.deepEqual(twErrors, [])
  await twPage.close()
  await closePreview(twServer)

  console.log(`Verified npm tarball (${Math.round(pack.size / 1024)} KiB), TypeScript imports, catalogue prompts, CLI, packaged documentation, Node, Chromium, and Vite apps with and without Tailwind.`)
} finally {
  try {
    await browser?.close()
  } finally {
    try {
      for (const previewServer of [...previews]) await closePreview(previewServer)
    } finally {
      await rm(temp, { recursive: true, force: true })
    }
  }
}
