# @hum2a/playground

Portable UI and motion specimens from the [Specimen Archive](https://playground.humza.website). Install the package to browse metadata, load a specimen's original HTML/CSS/JS, or embed it in an iframe. It has no runtime dependencies and does not bundle the archive site, its editor, or React.

- [Coding agent quickstart](llms.txt)
- [API reference](docs/api.md)
- [Integration recipes and copyable agent prompt](docs/recipes.md)

The docs ship in the tarball. In an npm install, point your coding agent at `node_modules/@hum2a/playground/llms.txt` to start with the docs for the exact installed version. Read this as a file, not as a JavaScript import.

## Install

After the first public release:

```bash
npm install @hum2a/playground
```

Before release, build a tarball from the repository with `npm run pack:package`, then run `npm install /path/to/hum2a-playground-0.1.0.tgz` in your app.

## Find and load a specimen

```ts
import { getSpecimen, resolvePayload, specimens } from '@hum2a/playground'

const specimen = getSpecimen('SPX-2950') // or 'blink-selection'
if (specimen) {
  const { files, spec, contract } = await resolvePayload(specimen)
  // files.html, files.css and optional files.js are standalone source strings.
  // spec is Markdown. contract contains the specimen's integration metadata.
}
```

- `specimens`: the catalogue in display order. Inspect properties such as `title`, `facets` and `inspiredBy` to filter without loading payloads.

  ```ts
  import { specimens } from '@hum2a/playground'

  const loops = specimens.filter((specimen) => specimen.facets.kind === 'loop')
  ```

- `getSpecimen(idOrRef)`: look up a slug or a case-insensitive SPX reference; returns `undefined` for an unknown value.
- `resolvePayload(specimen)`: load the original files, spec, contract and any payload-specific scaffold. `resolveSpecimen(specimen)` combines the metadata and payload.
- `getSpecimenFrameProps(idOrRef, options?)`: load a specimen and return iframe attributes. Unknown IDs return `undefined`. Pass `{ forceReducedMotion: true }` to also enable the archive's reduced-motion override. Supported motion behavior varies by specimen.

The package is ESM-only and includes TypeScript types. HTML/CSS/JS payloads load on demand; the initial import contains catalogue metadata. Specimen JavaScript is returned as source and only executes if you render it. Keep specimen CSS out of your host page unless you deliberately adapt it.

When you already know the specimen slug, import it directly to avoid including the catalogue metadata:

```ts
import blink from '@hum2a/playground/specimens/blink-selection'

const { files } = await blink.loadPayload()
```

Subpaths use exact slugs, not SPX references.

## Embed a specimen

In React (no package-specific component or stylesheet needed):

```tsx
import { getSpecimenFrameProps } from '@hum2a/playground'

// Load this once in your route, server render, or a client effect.
const preview = await getSpecimenFrameProps('SPX-2950')
const example = preview ? <iframe {...preview} loading="lazy" /> : null
```

In the browser without React:

```js
import { getSpecimenFrameProps } from '@hum2a/playground'

const preview = await getSpecimenFrameProps('SPX-2950')
if (preview) {
  const frame = document.createElement('iframe')
  frame.setAttribute('sandbox', preview.sandbox)
  frame.title = preview.title
  frame.width = String(preview.width)
  frame.height = String(preview.height)
  frame.srcdoc = preview.srcDoc
  document.body.append(frame)
}
```

Keep the sandbox at `allow-scripts` only. Don't add `allow-same-origin` or render specimen HTML and scripts directly into your app DOM. Only embed trusted specimens. Site CSP and Trusted Types settings may restrict inline scripts or assigning `srcdoc`; don't loosen your app's policy just to show a demo.

## License

No open-source license has been declared. See the [repository](https://github.com/Hum2a/playground) for provenance. Franchise names identify inspirations; they don't imply affiliation or grant rights to third-party material.
