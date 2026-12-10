# @hum2a/playground

Humza's UI kit, plus the portable specimens from the [Specimen Archive](https://playground.humza.website). Install it in a React, Vite, or Next app and import real components, or keep using the catalogue data and sandboxed iframes.

- [Coding agent quickstart](llms.txt)
- [API reference](docs/api.md)
- [Integration recipes](docs/recipes.md)

The docs ship in the tarball. Point a coding agent at `node_modules/@hum2a/playground/llms.txt` and read it as a file, not as a JavaScript import.

## Install

```bash
npm install @hum2a/playground
```

React 18 or 19 and `react-dom` are peer dependencies. This package does not bundle them. Before a release is on npm, build a tarball with `npm run pack:package` in the archive repo and install that file.

## Components

```tsx
import { Button, Card, Dialogue, Meter } from '@hum2a/playground'
import '@hum2a/playground/styles.css'

export function Party() {
  return (
    <Card title="Party" eyebrow="Slot 01" variant="ticket">
      <Dialogue speaker="Guide">Hold the line.</Dialogue>
      <Meter label="HP" value={40} max={100} variant="health" />
      <Button variant="charge">Charge</Button>
    </Card>
  )
}
```

Import the stylesheet once. Class names start with `pg-`. The default theme is dark. Wrap with `PlaygroundRoot` for `theme="light"` or `forceReducedMotion`.

### Tailwind v4

The stylesheet is written in `@layer components`, so utilities can override a component and the rules still beat Tailwind preflight. Import the kit **after** Tailwind:

```css
@import "tailwindcss";
@import "@hum2a/playground/styles.css";
```

### Without Tailwind

Import `@hum2a/playground/styles.css` from JavaScript, or `@import "@hum2a/playground/styles.css"` from your own CSS. No Tailwind package is required. Avoid unlayered element selectors (`button { background: … }`) if they fight the kit; component rules are layered so unlayered CSS wins.

`sideEffects` is set for CSS only, so JavaScript exports can still be tree-shaken when a bundler sees them as separate modules. The root entry includes the component kit and the catalogue metadata.

## Catalogue data

These exports are unchanged. They also live on `@hum2a/playground/specimens`, which does not import React. Use that subpath from Node scripts that only search the catalogue.

```ts
import { getSpecimen, resolvePayload, specimens } from '@hum2a/playground'

const specimen = getSpecimen('SPX-2950') // or 'blink-selection'
if (specimen) {
  const { files, spec, contract } = await resolvePayload(specimen)
}
```

```ts
import { specimens } from '@hum2a/playground/specimens'
```

- `specimens`: catalogue metadata in display order.
- `getSpecimen(idOrRef)`: slug or case-insensitive SPX reference. Unknown values return `undefined`.
- `resolvePayload(specimen)` / `resolveSpecimen(specimen)`: original files, spec, and contract.
- `getSpecimenFrameProps(idOrRef, options?)`: iframe attributes. `{ forceReducedMotion: true }` enables the archive override.
- `@hum2a/playground/specimens/<slug>`: one specimen, without the full catalogue. Slugs only, not SPX references.

```ts
import blink from '@hum2a/playground/specimens/blink-selection'
```

`SpecimenEmbed` is the React wrapper around the same sandboxed frame. Keep `sandbox` at `allow-scripts` only. Do not add `allow-same-origin`.

## For coding agents

Every specimen ships inside the package: metadata, source, spec, contract, the recreate prompt, and an adapt prompt. Nothing in that catalogue is hand-copied; the package build writes it from the registry.

| Need | Where |
| --- | --- |
| Search (no source) | `catalog/index.json` or `listSpecimens` / `searchSpecimens` from `@hum2a/playground/catalog` |
| One prompt and its source | `catalog/specimens/<slug>.md` or `getSpecimenPrompt(slug)` |
| Structured source | `catalog/specimens/<slug>.json` or `getSpecimenSource(slug)` |
| Listing | `llms-full.txt` |
| Shell | `npx playground specimen search <text>` · `npx playground specimen prompt <slug> --adapt` · `npx playground specimen copy <slug> <dir>` |

```js
import { getSpecimenPrompt, searchSpecimens } from '@hum2a/playground/catalog'

const [hit] = searchSpecimens('charge')
const adapt = getSpecimenPrompt(hit.id, 'adapt')
```

`@hum2a/playground/catalog` does not import React and does not load every specimen to read one. The default prompt is the exact recreate text. Pass `'adapt'` to port the effect into the host app.

Embed an original with `SpecimenEmbed` or `getSpecimenFrameProps` (`sandbox="allow-scripts"` only). For native UI, follow the adapt prompt and keep franchise branding out of the product. The React kit is the supported way to build new chrome; specimen CSS stays portable and is not edited to match a host.

The root import needs React even if you only call `getSpecimen`, because the component modules are on that entry. Data-only callers should use `@hum2a/playground/specimens`.

## Reduced motion and accessibility

Kit motion stops under `prefers-reduced-motion: reduce` and under `[data-force-reduced-motion="true"]` (set by `PlaygroundRoot`). Buttons, tabs, switches, dialogs, meters, and fields are keyboard accessible and expose names or values in text, not colour alone.

## License

[MIT](https://github.com/Hum2a/playground/blob/master/LICENSE), copyright Humza Butt, 2026. Franchise names on specimens identify inspirations. They do not imply affiliation or grant rights to third-party material.
