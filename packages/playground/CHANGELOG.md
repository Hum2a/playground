# Changelog

## [0.3.0](https://github.com/Hum2a/playground/compare/playground-v0.2.0...playground-v0.3.0) (2026-12-11)


### Features

* ship a React UI kit in @hum2a/playground 0.2.0 ([9c2599d](https://github.com/Hum2a/playground/commit/9c2599d6372ea05e4be2fa598f693e9dccee4d4c))
* ship every specimen prompt and source in @hum2a/playground ([a42f0a3](https://github.com/Hum2a/playground/commit/a42f0a36a4f696f333ac32f3b2d3db8f69f28c15))


### Bug Fixes

* close the kit accessibility and docs gaps from review ([0041e58](https://github.com/Hum2a/playground/commit/0041e582303171c2b3c986fed2712bc610445fba))
* keep catalogue prompts, scaffolds, and checks aligned ([09c7e83](https://github.com/Hum2a/playground/commit/09c7e837e4336a6980fbb684a781ad6730314028))

## 0.2.0

- The package ships the whole specimen catalogue for humans and coding agents: `catalog/index.json`, `catalog/specimens/<slug>.json`, `catalog/specimens/<slug>.md`, and `llms-full.txt`, generated from the registry at build time. Each record includes metadata, source, spec, contract, dependencies, the recreate prompt, and an adapt prompt.
- `@hum2a/playground/catalog` is a React-free Node API: `listSpecimens`, `searchSpecimens`, `getCatalogSpecimen`, `getSpecimenRecord`, `getSpecimenPrompt`, `getSpecimenSource`, `readCatalogIndex`. One specimen read does not load the rest. Per-slug `@hum2a/playground/specimens/<slug>` is unchanged.
- CLI: `playground specimen list|search|show|prompt|source|copy`.
- Adapt prompts include the host scaffold when a specimen has one. `getSpecimenSource` returns `scaffold` from the record or from `preview.scaffold`.
- React components for games and apps: Button, IconButton, Card, Badge, Meter, Stat, Dialogue, SelectList, Tabs, TextField, Toggle, Notice, Dialog, ResultBanner, Countdown, Chip, Kbd, Spinner, Tooltip, LockPlate, Portrait, Tray, PlaygroundRoot, and SpecimenEmbed. Props and variants are typed.
- React and react-dom are peer dependencies and are not bundled. The package stays ESM, with declarations and an exports map.
- Styles ship as `@hum2a/playground/styles.css` (`sideEffects` covers CSS). The file uses `@layer components`, so import it on its own or after Tailwind v4.
- Catalogue lookup and iframe helpers stay on the package root. The same React-free API is also at `@hum2a/playground/specimens`. Per-slug imports are unchanged.
- Importing the package root loads the React components, so that entry needs the React peer. Data-only Node scripts can import `@hum2a/playground/specimens` instead.

## 0.1.0

- First npm package for the Specimen Archive: metadata and lookup, per-specimen imports, lazy portable payloads, TypeScript types, and sandboxed iframe props.
- Bundle a version-matched agent quickstart, API reference and runnable integration recipes.
- Document a catalogue-filter example. Keywords and `engines` now describe the package. No public API change.
- The package homepage points at https://playground.humza.website.
- Licensed under MIT. No public API change.
