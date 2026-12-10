# Recipes

Install the library using the [quickstart](../README.md). Use a local tarball if the requested version isn't on the npm registry. These recipes use public package exports; do not import from its `dist` directory.

## 1. Find a motion pattern without loading the demos

This Node ESM example searches titles, blurbs and tags for selection interactions. Save it as `find.mjs`, then run `node find.mjs` from your project.

```js node-smoke
import { specimens } from '@hum2a/playground'

const candidates = specimens
  .filter(({ facets, title, blurb, tags }) =>
    facets.kind === 'interaction' &&
    [title, blurb, ...tags].join(' ').toLowerCase().includes('selection'),
  )
  .slice(0, 5)
  .map(({ id, ref, title, motion }) => ({
    id, ref, title, reducedMotion: motion.respectsReducedMotion,
  }))

console.table(candidates)
```

Use the shortlist as a starting point, not a ranked recommendation. Check each selected entry's scope, dependencies and reduced-motion note. Search on the installed version; counts and available specimens can change.

## 2. Inspect one specimen before adapting it

Save as `inspect.mjs` and run `node inspect.mjs`. The direct import avoids the full catalogue.

```js node-smoke
import blink from '@hum2a/playground/specimens/blink-selection'

const payload = await blink.loadPayload()
console.log(blink.ref, blink.title)
console.log(payload.spec)
console.dir(payload.contract, { depth: null })
console.log(payload.integration ?? blink.integration ?? [])
console.log(payload.acceptance ?? blink.acceptance ?? [])
```

If you need to export raw files, write `files.html` to `demo.html`, `files.css` to `demo.css`, and `files.js` to `demo.js` only if present. A fragment may still need its scaffold, and the browser demo may need its script loaded as a module. For a preview, use the packaged iframe helper rather than writing your own HTML wrapper.

## 3. Embed the original in a browser app

Use this as a module in a bundled browser app. The sandbox prevents the demo from sharing your app's origin.

```js browser-smoke
import { getSpecimenFrameProps } from '@hum2a/playground'

const props = await getSpecimenFrameProps('SPX-2950')
if (props) {
  const frame = document.createElement('iframe')
  frame.title = props.title
  frame.setAttribute('sandbox', props.sandbox)
  frame.width = String(props.width)
  frame.height = String(props.height)
  frame.srcdoc = props.srcDoc
  document.body.append(frame)
}
```

For React, load the frame props in a route loader, a server component if your framework supports one, or a client effect. Pass the result to a normal synchronous component:

```tsx
import type { SpecimenFrameProps } from '@hum2a/playground'

export function SpecimenPreview({ preview }: { preview?: SpecimenFrameProps }) {
  if (!preview) return <p>Preview unavailable.</p>
  return <iframe {...preview} loading="lazy" style={{ maxWidth: '100%', border: 0 }} />
}
```

Use your app's normal loading and error states. Test the actual iframe on a narrow viewport and with reduced motion. Never grant `allow-same-origin` just to work around a blocked preview.

## 4. Render kit components

Use this in a React app after `import '@hum2a/playground/styles.css'` (or after Tailwind, as CSS `@import`). The components are the native UI. `SpecimenEmbed` is only for showing an original catalogue demo.

```tsx
import { Button, Card, Meter, PlaygroundRoot, Tabs } from '@hum2a/playground'
import '@hum2a/playground/styles.css'

export function Board() {
  return (
    <PlaygroundRoot theme="dark" cursor="target">
      <Card title="Round" eyebrow="Table 2" variant="panel">
        <Meter label="HP" value={40} max={100} variant="health" />
        <Button variant="charge">Charge</Button>
      </Card>
      <Tabs
        label="Loadout"
        transition="pill"
        items={[
          { id: 'gear', label: 'Gear', panel: 'Pack' },
          { id: 'map', label: 'Map', panel: 'Route' },
        ]}
      />
    </PlaygroundRoot>
  )
}
```

With Tailwind v4, skip the JavaScript CSS import and put both imports in your global CSS, kit last:

```css
@import "tailwindcss";
@import "@hum2a/playground/styles.css";
```

Check keyboard focus, a narrow viewport, and `prefers-reduced-motion`. `PlaygroundRoot` with `forceReducedMotion` sets `data-force-reduced-motion="true"`.

## 5. Read one specimen’s prompt without loading the catalogue

Save as `prompt.mjs` and run `node prompt.mjs`. This uses `@hum2a/playground/catalog`, which does not import React. `getSpecimenPrompt` reads the catalogue index and that specimen’s file. It does not load the other specimen records.

```js node-smoke
import { getSpecimenPrompt, searchSpecimens } from '@hum2a/playground/catalog'

const [hit] = searchSpecimens('charge meter')
const prompt = getSpecimenPrompt(hit.id, 'adapt')
console.log(hit.ref, hit.id)
console.log(prompt.slice(0, 80))
```

The same text is on disk at `node_modules/@hum2a/playground/catalog/specimens/<slug>.md` (adapt prompt, then the exact recreate prompt) and `.json` (metadata, `files`, `spec`, `contract`, `prompts`). Search `catalog/index.json` before opening a specimen file. From a shell: `npx playground specimen search charge` and `npx playground specimen prompt <slug> --adapt`.

## 6. Give a coding agent a concrete task

Replace the bracketed parts with your app's actual surface and constraints. Reference the docs in the installed package when they differ from this repository.

> Use `@hum2a/playground` as a reference for **[interaction or screen]** in **[existing app/framework]**. Read `llms.txt`, then search `catalog/index.json` or call `searchSpecimens` from `@hum2a/playground/catalog`. Find at most three real specimens and report their exact slugs and SPX references. Read the best candidate’s `catalog/specimens/<slug>.md` (or `getSpecimenPrompt(slug, 'adapt')`) before editing. **[Embed it unchanged / adapt the behavior natively]**. For an embed, keep `sandbox="allow-scripts"` only. For native UI, connect it to real app state, reuse the app's tokens and semantics, and preserve the behavior rather than copying franchise branding. Verify the working screen on mobile, with keyboard input, and with reduced motion. Say what you tested and what changed from the reference.
