# API reference

The package is ESM and ships its own TypeScript declarations. React and react-dom are peer dependencies (`>=18`) and are not bundled. Import `@hum2a/playground/styles.css` once for the components. Catalogue helpers do not require a provider.

Importing `@hum2a/playground` evaluates the component modules, so that entry needs React to load. `@hum2a/playground/specimens` exports the same catalogue helpers and does not import React. `@hum2a/playground/specimens/<slug>` is one metadata entry.

## Components

All of these are named exports of `@hum2a/playground`.

| Export | Role |
| --- | --- |
| `PlaygroundRoot` | Optional dark/light theme, `forceReducedMotion`, and `cursor` (`none`, `glow`, `target`, `ghost`, `blob`, `splash`, `pixel`, `swarm`, `crosshair`). |
| `Button` | `variant`: `solid`, `ghost`, `danger`, `charge`. `size`: `sm`, `md`. `loading` sets `aria-busy` and disables the button. |
| `IconButton` | Square button. `label` is required and becomes `aria-label`. |
| `Card` | `variant`: `panel`, `ticket`, `inset`. |
| `Badge` | `tone`: `neutral`, `ready`, `caution`, `danger`, `locked`. |
| `Meter` | `role="meter"` with value, min, and max. `variant`: `neutral`, `health`, `charge`, `caution`. |
| `Stat` | One figure plus label. `tone`: `neutral`, `health`, `charge`, `caution`. |
| `Dialogue` | Speaker plate. Accessible name includes the speaker. |
| `SelectList` | Listbox. Arrows move, Enter/Space commits, click selects. |
| `Tabs` | Tab semantics. Arrows, Home, and End move the selected tab. `transition`: `slide` (default), `pill`, `stretch`, `gooey`, `pixel`, `flip`. |
| `TextField` | Labelled input. `error` sets `aria-invalid`. |
| `Toggle` | `role="switch"` with `aria-checked`. |
| `Notice` | `tone`: `note`, `caution` (`role="status"`), `danger` (`role="alert"`). |
| `Dialog` | Modal. Escape and the backdrop call `onClose`. Focus is restored on close. |
| `ResultBanner` | `tone`: `victory`, `defeat`, `draw`, each written as text. |
| `Countdown` | Static time readout. Pass `value` from your own clock. |
| `Chip` | Tag. With `onClick`, `aria-pressed` reflects `selected`. |
| `Kbd` | Key cap. |
| `Spinner` | `role="status"`. The mark does not spin under reduced motion. |
| `Tooltip` | Visible on hover and focus. `aria-describedby` points at the label. |
| `LockPlate` | Prints Locked or Open. |
| `Portrait` | Name and optional image. The image is decorative. |
| `Tray` | Non-modal docked region. |
| `SpecimenEmbed` | Sandboxed iframe for a slug or SPX reference. Unknown ids render "Specimen unavailable." |

Prop types exported from the root: `PlaygroundRootProps`, `ButtonProps`, `ButtonVariant`, `ButtonSize`, `IconButtonProps`, `CardProps`, `CardVariant`, `BadgeProps`, `BadgeTone`, `MeterProps`, `MeterVariant`, `StatProps`, `StatTone`, `DialogueProps`, `SelectListProps`, `SelectListOption`, `TabsProps`, `TabItem`, `TabsTransition`, `TextFieldProps`, `ToggleProps`, `NoticeProps`, `NoticeTone`, `DialogProps`, `ResultBannerProps`, `ResultTone`, `CountdownProps`, `ChipProps`, `KbdProps`, `SpinnerProps`, `TooltipProps`, `LockPlateProps`, `PortraitProps`, `TrayProps`, `SpecimenEmbedProps`, `PlaygroundCursor`, `PlaygroundTheme`.

Styles use `@layer components` and the `pg-` prefix. In Tailwind v4, import this file after `tailwindcss`. The export sets the `style` condition so Tailwind's CSS resolver accepts it. Without Tailwind, import the same file alone. `sideEffects` is `["**/*.css"]`.

## Public catalogue imports

| Import from `@hum2a/playground` or `@hum2a/playground/specimens` | Returns | Use it for |
| --- | --- | --- |
| `specimens` | `Specimen[]` | Catalogue metadata in display order. Treat entries as read-only. |
| `getSpecimen(idOrRef: string)` | `Specimen \| undefined` | Lookup by exact slug or case-insensitive SPX reference, ignoring surrounding whitespace. |
| `resolvePayload(specimen: Specimen)` | `Promise<SpecimenPayload>` | Original file contents, spec, and integration data. Memoized by specimen ID; use catalogue entries. |
| `resolveSpecimen(specimen: Specimen)` | `Promise<SpecimenResolved>` | Combined metadata and payload, without the `loadPayload` method. |
| `getSpecimenFrameProps(idOrRef: string, options?: SpecimenFrameOptions)` | `Promise<SpecimenFrameProps \| undefined>` | Ready-to-use sandboxed iframe attributes. A missing specimen returns `undefined`. |

`@hum2a/playground/specimens/<slug>` has one default export, a `Specimen`. Example: `import blink from '@hum2a/playground/specimens/blink-selection'`. Use a literal import for a known slug so your bundler can resolve it. For an ID chosen at runtime in a browser build, use `getSpecimen(value)` rather than building a dynamic bare import string. The wildcard declarations allow TypeScript to type-check syntactically valid subpaths even when a slug doesn't exist; confirm the actual slug.

Other types exported at the root and from `@hum2a/playground/specimens`: `Specimen`, `SpecimenPayload`, `SpecimenResolved`, `SpecimenFrameProps`, `SpecimenFrameOptions`, `FacetKey`, `SpecimenFacets`, `SpecimenKind`, `SpecimenScope`, `SpecimenTech`, `SpecimenIntensity`, `SpecimenInspiration`, `InspirationFranchiseId`, and `InspirationWorkId`. These are type-only, not runtime exports.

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

## Catalogue files and prompts

`@hum2a/playground/catalog` is a Node API. It does not import React. Importing it does not load specimen source; each call reads `catalog/index.json` or one file under `catalog/specimens/`.

| Import | Returns | Use it for |
| --- | --- | --- |
| `readCatalogIndex()` | `{ name, version, description, specimens }` | The search index, in catalogue order. |
| `listSpecimens(query?)` | `CatalogSummary[]` | Filter by `text`, `tag`, `kind`, `tech`, `scope`, `intensity`, `franchise`, or `work`. |
| `searchSpecimens(text)` | `CatalogSummary[]` | Case-insensitive text search. |
| `getCatalogSpecimen(idOrRef)` | `CatalogSummary \| undefined` | One summary by slug or SPX reference. |
| `getSpecimenRecord(idOrRef)` | `CatalogRecord \| undefined` | Metadata, `files`, `spec`, `contract`, `integration`, `acceptance`, and `prompts`. |
| `getSpecimenPrompt(idOrRef, mode?)` | `string \| undefined` | `full` (default, exact recreate), `adapt`, `code`, or `contract`. |
| `getSpecimenSource(idOrRef)` | `SpecimenSource \| undefined` | HTML, CSS, optional JS, spec, contract, and usage notes. |

There is no separate stored “authoring prompt” in the repo. `prompts.full` is the recreate prompt the archive builds from the specimen (`buildPrompt`). `prompts.adapt` is the port-into-this-codebase prompt. `spec` is the design note. `contract` is the machine-readable contract. `deps` is `'none'` or a list of specimen-level hints, not npm packages. Category in this catalogue is `facets.kind` plus optional `inspiredBy.franchise` and `inspiredBy.works`.

Plain files, for an agent that does not execute the package:

- `catalog/index.json`
- `catalog/specimens/<slug>.json`
- `catalog/specimens/<slug>.md` (adapt prompt, then the recreate prompt)
- `llms-full.txt` (one line per specimen, no source)

`@hum2a/playground/specimens/<slug>` stays the cheap metadata module. It does not inline the prompt file. The CLI is `playground specimen list|search|show|prompt|source|copy`.

## Preview

The preview helper returns `{ title, sandbox, srcDoc, width, height }`. The sandbox value is always `'allow-scripts'`. Use the provided title and keep isolation intact. The dimensions are defaults, not a promise that every artifact will fit an arbitrary container. Pass `{ forceReducedMotion: true }` to set the archive's reduced-motion override for specimens that honor it. The helper does not execute scripts until a browser renders the resulting document.

Lookup misses are normal and return `undefined`. Import or payload-loading failures are different and can reject; handle them at the caller's loading boundary. An iframe preview, including `SpecimenEmbed`, can be restricted by the host's CSP or Trusted Types. Keep `sandbox="allow-scripts"` and adapt the integration or the host policy if that restriction blocks the preview.

## Styles

`@hum2a/playground/styles.css` is plain CSS. It does not include Tailwind, a reset of the host page, or webfonts. Components set their own background, border, and focus ring, and they inherit the host font.
