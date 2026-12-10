# Changelog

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
