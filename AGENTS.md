# Agent notes — Specimen Archive

Static specimen catalogue. Content lives in git; no accounts, database, or CMS.

**Public site:** https://playground.humza.website  
**Pages project:** `playground` (see [`wrangler.toml`](./wrangler.toml)). That file also names `playground.humza-butt.space` as a Pages hostname. Do not retarget `.github/workflows/deploy.yml`. Production Pages deploy runs on push to `master` only. Pull requests build and test; they do not deploy, and they do not get a preview URL comment. Do not delete existing preview deployments.

Contributors: [CONTRIBUTING.md](./CONTRIBUTING.md). Doc map: [docs/README.md](./docs/README.md). Releases: [docs/releasing.md](./docs/releasing.md).

## Package documentation

For changes to the public npm API, update [the package API reference](packages/playground/docs/api.md), [recipes](packages/playground/docs/recipes.md) and [agent quickstart](packages/playground/llms.txt) together. Run `npm run test:package` to check the docs and examples against the installed tarball. The root [llms.txt](llms.txt) is the repository entry point; the package ships its own versioned copy.

## Site and package parity

Every new UI component or specimen must be built for **both** the site and `@hum2a/playground` in the same change (see `.cursor/rules/16_site-and-package-parity.mdc`): new kit components ship in `src/package/` + package docs + `src/docs/kitApiData.ts` + `examples/showcase/App.tsx`; new specimens register in `registry/order.ts` so both the archive site and the npm package catalogue build include them cleanly.

## UI kit for other repos

`@hum2a/playground` is the default UI kit for Humza's React apps (Vite, Next, or any React 18/19 app).

- `npm install @hum2a/playground` (React and react-dom stay peer dependencies).
- `import { Button, Card, Meter, Dialogue, SelectList } from '@hum2a/playground'`.
- Import styles once: `import '@hum2a/playground/styles.css'`. With Tailwind v4, `@import` that file **after** `tailwindcss`. Without Tailwind, import the same file and do not add Tailwind for this package.
- Catalogue data and iframe helpers stay on the package root and on `@hum2a/playground/specimens` (that subpath does not import React). Per-slug imports stay `@hum2a/playground/specimens/<slug>`.
- Show an original specimen with `SpecimenEmbed` or `getSpecimenFrameProps`. Keep `sandbox="allow-scripts"` only.
- Do not paste specimen CSS into archive chrome, and do not import kit CSS into this archive's chrome. Chrome stays monochrome; kit colour belongs in consumer apps and in `examples/showcase`.
- Do not publish the package from an agent task. Humza publishes. Release Please publishes `@hum2a/playground` from `.github/workflows/release-please.yml` when it creates a release (`docs/releasing.md`).

### For coding agents in a consumer repo

The package build writes the whole catalogue into the tarball (no hand-maintained copy). From the installed package:

1. Search `node_modules/@hum2a/playground/catalog/index.json`, or `llms-full.txt` for a one-line listing.
2. Open `catalog/specimens/<slug>.md` (adapt prompt, then the exact recreate prompt and source) or `.json` (metadata, `files`, `spec`, `contract`, `deps`, `prompts`).
3. Or call `searchSpecimens` / `getSpecimenPrompt` / `getSpecimenSource` from `@hum2a/playground/catalog`. That entry is React-free and reads one specimen file at a time.
4. Shell: `npx playground specimen search <text>`, `npx playground specimen prompt <slug> --adapt`, `npx playground specimen copy <slug> <dir>`.
5. Embed with `SpecimenEmbed` / `getSpecimenFrameProps`, or port using the adapt prompt. Do not copy franchise branding into the product.

There is no separate authoring-prompt file in the repo. `prompts.full` is the recreate prompt built from the specimen. `prompts.adapt` is the port-into-this-codebase prompt. `spec` and `contract` are the design note and the machine contract.

## Persona gallery

`/persona` is a separate flashy experience (calling card, thief select, filtered galleries, asset lightbox) using Humza’s licensed Persona 5 assets. Assets are pulled at **build time** by `npm run persona:pull` (`scripts/pull-persona-assets.mjs`) with `P5_ASSETS_KEY` into gitignored `public/persona/`, then ship as static files in the deployed Pages site. The key and the pulled binaries are never committed; the browser never contacts the private assets API (it only loads those static files). Without the key on a clean checkout, pages render placeholder frames from `src/persona/data/catalogue.json`; an existing ready pull is preserved. Related: [p5.humza.website](https://p5.humza.website), [`@hum2a/persona5-assets`](https://www.npmjs.com/package/@hum2a/persona5-assets). See `.cursor/rules/57_persona.mdc`.

## Monochrome chrome

Site chrome is monochrome by policy, in both light and dark. The stored choice lives in `localStorage` under `archive-theme`. The applied theme is `data-theme` on `documentElement`. With nothing stored, chrome follows `prefers-color-scheme`. The only accent is `--verdigris` (`#4E9E8F` in dark, `#1D6B5E` in light), used solely for interactive affordances (focus rings, active states, copy confirmation). Never use it decoratively or as a gradient. Colour on the page otherwise comes only from specimens rendered inside previews.

## Sandboxed iframe previews

Every specimen preview renders in an `<iframe>` with `sandbox="allow-scripts"` only. Never add `allow-same-origin` alongside it — that combination un-sandboxes the frame. Specimens must not read the parent, use storage, or navigate.

## Portable specimen CSS

Specimen CSS is never edited to fit the site. It stays verbatim and portable — no scoping prefixes, no restyling to match chrome tokens. Isolation comes from the iframe, not from CSS modules or renamed classes.

## Taxonomy

Every specimen needs required `facets` (kind / tech / scope / intensity) plus optional free `tags`. Game lineage uses optional `inspiredBy` from the inspiration directory (`src/specimens/inspiration.ts`, `docs/inspiration-directory.md`). See `.cursor/rules/35_taxonomy.mdc`.

## Specimen layout

- Demos live under `src/specimens/library/<franchise>/<id>/` (franchise matches `inspiredBy`, else `original`).
- Registry is **sharded**: `registry/shards/<franchise>.ts` + canonical `registry/order.ts`, assembled in `registry/assemble.ts`. `index.ts` is a thin barrel only — never a mega import list. No `import.meta.glob`.
- Prefer `npm run spec:ship` from `.wip-aside/<id>/` when adding specimens (parallel-agent safe). See `.cursor/rules/20_structure.mdc` / `30_specimens.mdc`.

## New specimen commits

After a new specimen is registered and verified, agents auto-commit it (`Add SPX-NNN …`) without waiting to be asked. See `.cursor/rules/36_specimen-commits.mdc`.

## Layout checks

Pull requests run Playwright, including mobile and tablet projects in `e2e/mobile.spec.ts` (320, 375, 390, 412, and 768; Chromium and WebKit). Known overflow and tap-target bugs are allow-listed there. Do not edit specimen or chrome CSS just to satisfy that file, and do not add an allow-list row for a regression you introduced.

## Load performance

Pull requests also run mobile Lighthouse CI (`.github/workflows/lighthouse.yml`, budgets in `docs/performance-budgets.md`). Do not raise a budget to make that job pass. The LCP gate is temporarily 4s; the target is 3s, tracked in issue #40, and the budget should go back to 3000ms once #40 lands.

Catalogue registry entries are **metadata only**. HTML/CSS/JS/spec/contract live in each folder’s `payload.ts` and load via explicit `loadPayload` (never `import.meta.glob`). Routes are code-split so Shell paints before specimen meta; the filtered plate grid is windowed and its iframes start unmounted until near the viewport. See `.cursor/rules/20_structure.mdc` / `55_catalogue.mdc` / `60_testing.mdc`.

## Inspiration checklists

- **Persona 5:** [`docs/catalogue/persona-5-specimen-catalogue.md`](docs/catalogue/persona-5-specimen-catalogue.md) — open rows reserve `SPX-015`–`SPX-312`.
- **Persona 3:** [`docs/catalogue/persona-3-specimen-catalogue.md`](docs/catalogue/persona-3-specimen-catalogue.md) — open rows reserve `SPX-400`–`SPX-635`.
- **Pokémon:** [`docs/catalogue/pokemon-specimen-catalogue.md`](docs/catalogue/pokemon-specimen-catalogue.md) — open rows reserve `SPX-700`–`SPX-965`.
- **Dragon Ball:** [`docs/catalogue/dragonball-specimen-catalogue.md`](docs/catalogue/dragonball-specimen-catalogue.md) — open rows reserve `SPX-966`–`SPX-1209`.
- **iOS & macOS:** [`docs/catalogue/ios-macos-specimen-catalogue.md`](docs/catalogue/ios-macos-specimen-catalogue.md) — open rows reserve `SPX-1300`–`SPX-1557`.
- **Android:** [`docs/catalogue/android-specimen-catalogue.md`](docs/catalogue/android-specimen-catalogue.md) — open rows reserve `SPX-1558`–`SPX-1974`.
- **My Hero Academia:** [`docs/catalogue/my-hero-academia-specimen-catalogue.md`](docs/catalogue/my-hero-academia-specimen-catalogue.md) — open rows reserve `SPX-1975`–`SPX-2343`.
- **Naruto:** [`docs/catalogue/naruto-specimen-catalogue.md`](docs/catalogue/naruto-specimen-catalogue.md) — open rows reserve `SPX-2344`–`SPX-2918`.
- **Persona 4:** [`docs/catalogue/persona-4-specimen-catalogue.md`](docs/catalogue/persona-4-specimen-catalogue.md) — open rows reserve `SPX-2919`–`SPX-3109`.
- **Netflix:** [`docs/catalogue/netflix-specimen-catalogue.md`](docs/catalogue/netflix-specimen-catalogue.md) — open rows reserve `SPX-3110`–`SPX-3306`.
- **PlayStation:** [`docs/catalogue/playstation-specimen-catalogue.md`](docs/catalogue/playstation-specimen-catalogue.md) — open rows reserve `SPX-3307`–`SPX-3522`.
- **Newspaper & Editorial:** [`docs/catalogue/newspaper_editorial_motion_ui_specimen_catalogue.md`](docs/catalogue/newspaper_editorial_motion_ui_specimen_catalogue.md) — open rows reserve `SPX-3523`–`SPX-3759`.
- **Music Equipment:** [`docs/catalogue/music_equipment_motion_ui_specimen_catalogue.md`](docs/catalogue/music_equipment_motion_ui_specimen_catalogue.md) — open rows reserve `SPX-3760`–`SPX-4069`.
- **Manga:** [`docs/catalogue/manga_motion_ui_specimen_catalogue.md`](docs/catalogue/manga_motion_ui_specimen_catalogue.md) — open rows reserve `SPX-4070`–`SPX-4339`.
- **Final Fantasy:** [`docs/catalogue/final-fantasy-specimen-catalogue.md`](docs/catalogue/final-fantasy-specimen-catalogue.md) — open rows reserve `SPX-4340`–`SPX-4547` (`FF-012` Victory Results Tally keeps `SPX-014`).

When a listed specimen ships, mark it `[x]` in the matching checklist in the same change (`.cursor/rules/37_persona-catalogue.mdc`). Non-catalogue specimens use gaps not reserved by those ranges (typically `SPX-313`–`SPX-399`, `SPX-636`–`SPX-699`, `SPX-1210`–`SPX-1299`, or `SPX-4548+`).

See `docs/design-spec.md` for the full product contract. Do not treat `docs/catalogue/*-50-prompts.md` or a legacy redirect filename as the registration instructions. Shards and `registry/order.ts` are the registry.
