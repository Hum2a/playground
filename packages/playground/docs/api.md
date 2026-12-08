# API reference

Use an ESM import. The package ships its own TypeScript declarations, has no runtime dependencies, and requires no React provider, plugin, or global stylesheet. It does not ship the archive website or its internal modules.

## Public imports

| Import from `@hum2a/playground` | Returns | Use it for |
| --- | --- | --- |
| `specimens` | `Specimen[]` | Catalogue metadata in display order. Treat entries as read-only. |
| `getSpecimen(idOrRef: string)` | `Specimen \| undefined` | Lookup by exact slug or case-insensitive SPX reference, ignoring surrounding whitespace. |
| `resolvePayload(specimen: Specimen)` | `Promise<SpecimenPayload>` | Original file contents, spec, and integration data. Memoized by specimen ID; use catalogue entries. |
| `resolveSpecimen(specimen: Specimen)` | `Promise<SpecimenResolved>` | Combined metadata and payload, without the `loadPayload` method. |
| `getSpecimenFrameProps(idOrRef: string, options?: SpecimenFrameOptions)` | `Promise<SpecimenFrameProps \| undefined>` | Ready-to-use sandboxed iframe attributes. A missing specimen returns `undefined`. |

`@hum2a/playground/specimens/<slug>` has one default export, a `Specimen`. Example: `import blink from '@hum2a/playground/specimens/blink-selection'`. Use a literal import for a known slug so your bundler can resolve it. For an ID chosen at runtime in a browser build, use `getSpecimen(value)` rather than building a dynamic bare import string. The wildcard declarations allow TypeScript to type-check syntactically valid subpaths even when a slug doesn't exist; confirm the actual slug.

Types exported at the root: `Specimen`, `SpecimenPayload`, `SpecimenResolved`, `SpecimenFrameProps`, `SpecimenFrameOptions`, `FacetKey`, `SpecimenFacets`, `SpecimenKind`, `SpecimenScope`, `SpecimenTech`, `SpecimenIntensity`, `SpecimenInspiration`, `InspirationFranchiseId`, and `InspirationWorkId`. These are type-only, not runtime exports.

## Metadata

- `id`: exact slug, such as `blink-selection`. `ref`: browseable catalogue reference, such as `SPX-2950`.
- `title`, `blurb`, `tags`, `origin`, and optional `inspiredBy`: use for discovery. Freeform tags are not an exhaustive taxonomy.
- `facets`: four fixed dimensions in this version.

| Key | Values |
| --- | --- |
| `kind` | `overlay`, `transition`, `loop`, `interaction` |
| `tech` | `css-only`, `tiny-js` |
| `scope` | `card`, `fullscreen`, `inline` |
| `intensity` | `subtle`, `graphic`, `maximal` |

- `deps`: the literal string `'none'` or an array of specimen-level dependency hints, not npm install instructions.
- `motion`: flags for looping and reduced-motion support, with an optional explanatory note. Inspect the selected specimen instead of assuming every animation behaves the same way.
- `preview`: suggested dimensions, background and accessible label, with an optional scaffold.
- `loadPayload()`: asynchronous payload loader on a metadata entry, including a directly imported entry. Metadata imports do not execute the demo's scripts.

## Payload

`files.html`, `files.css` and optional `files.js` are source strings. Some specimens have no JavaScript. The HTML may be a fragment intended for a scaffold, not an entire page. `spec` is Markdown; `contract` is typed as `unknown`. Inspect or narrow the contract per specimen rather than assuming one schema. Use the payload's optional `scaffold`, `integration` and `acceptance` when present; older entries can also have those notes in metadata (`preview.scaffold` for scaffolding). Keep the original source intact when embedding.

## Preview

The preview helper returns `{ title, sandbox, srcDoc, width, height }`. The sandbox value is always `'allow-scripts'`. Use the provided title and keep isolation intact. The dimensions are defaults, not a promise that every artifact will fit an arbitrary container. Pass `{ forceReducedMotion: true }` to set the archive's reduced-motion override for specimens that honor it. The helper does not execute scripts until a browser renders the resulting document.

Lookup misses are normal and return `undefined`. Import or payload-loading failures are different and can reject; handle them at the caller's loading boundary. An iframe preview can also be restricted by the host's CSP or Trusted Types; prefer adapting the pattern over widening policy.
