<div align="center">

# Specimen Archive

[![CI](https://github.com/Hum2a/playground/actions/workflows/ci.yml/badge.svg)](https://github.com/Hum2a/playground/actions/workflows/ci.yml)
[![Deploy](https://github.com/Hum2a/playground/actions/workflows/deploy.yml/badge.svg)](https://github.com/Hum2a/playground/actions/workflows/deploy.yml)
[![npm](https://img.shields.io/npm/v/@hum2a/playground?color=4E9E8F&label=%40hum2a%2Fplayground)](https://www.npmjs.com/package/@hum2a/playground)
[![unpacked size](https://img.shields.io/npm/unpacked-size/@hum2a/playground)](https://www.npmjs.com/package/@hum2a/playground)
[![Node](https://img.shields.io/badge/node-%E2%89%A522.22.2-339933?logo=node.js&logoColor=white)](./package.json)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](./tsconfig.json)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](./package.json)
[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare-Pages-F38020?logo=cloudflare&logoColor=white)](https://playground.humza.website)
[![license](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

![Specimen Archive](public/og.png)

**Portable motion artifacts** with live sandboxed previews and one-click recreation prompts.  
The chrome stays monochrome so the specimens keep the colour.

**Live:** [playground.humza.website](https://playground.humza.website) · also [playground.humza-butt.space](https://playground.humza-butt.space)

[Catalogue](https://playground.humza.website/) · [Playground](https://playground.humza.website/playground) · [Persona](https://playground.humza.website/persona) · [Package docs](https://playground.humza.website/docs) · [npm](https://www.npmjs.com/package/@hum2a/playground)

</div>

---

## What's inside

| Route | Experiment |
| --- | --- |
| `/` | Catalogue — facet filters, inspiration, search, four plate densities (URL-synced) |
| `/s/:id` | Specimen detail — live preview, Spec / Markup / Styles / Contract / Prompt |
| `/playground` | HTML / CSS / JS editor with drafts, share link, and zip export |
| `/persona` | Persona 5 experience — calling card, thief select, filtered galleries, asset lightbox |
| `/persona/thieves` | Phantom Thieves roster |
| `/persona/thieves/:id` | Character page |
| `/persona/gallery` | Licensed art gallery (+ lightbox) |
| `/persona/personas` | Persona roster |
| `/docs` | In-site docs for `@hum2a/playground` |
| `/about` | What the archive is, and what it is not |

Also ships as **`@hum2a/playground`**: React UI kit, catalogue metadata, per-specimen source, and adapt/recreate prompts.

| View | Preview |
| --- | --- |
| Catalogue (desktop) | ![Catalogue on a desktop](docs/media/catalogue-desktop.png) |
| Catalogue (phone) | ![Catalogue on a phone](docs/media/catalogue-mobile.png) |
| Light theme | ![Catalogue in the light theme](docs/media/catalogue-light.png) |

## Tech stack

| Layer | Choice |
| --- | --- |
| App | React 19 · Vite · TypeScript · npm |
| Routing | `react-router-dom` (lazy route bodies) |
| Chrome CSS | Vanilla CSS + tokens in `src/styles/` (no Tailwind on the archive site) |
| Fonts | Archivo Variable · Inter Tight · JetBrains Mono |
| Editor | CodeMirror 6 (playground only, lazy-loaded) |
| Motion | Motion / GSAP where specimens need them; chrome respects reduced motion |
| Tests | Vitest (unit) · Playwright (route smokes, including `/persona`) |
| Host | Cloudflare Pages → `dist` (`wrangler.toml`, project `playground`) |
| Package | `@hum2a/playground` built from `src/package/` + specimen catalogue |

Invariants that do not bend: monochrome chrome (verdigris only for interactive affordances), sandboxed previews (`sandbox="allow-scripts"` only), and portable specimen CSS (never scoped to fit the site).

## Setup

Node **22.22.2+** (Node 24.15+ and Node 26+ also work).

```bash
git clone https://github.com/Hum2a/playground.git
cd playground
npm ci
npm run dev
```

Open the URL Vite prints. `npm run build` typechecks and writes the site to `dist`.

### Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | `prebuild` pulls Persona assets, then typecheck + production build |
| `npm run preview` | Serve `dist` locally |
| `npm run typecheck` | `tsc -b` |
| `npm run lint` | oxlint (specimen `demo.js` and `scripts/ephemeral` ignored) |
| `npm run test` | Vitest unit tests |
| `npm run test:e2e` | Playwright smokes — needs `npx playwright install chromium` |
| `npm run spec:check` | Validate the specimen registry |
| `npm run spec:new -- <slug>` | Scaffold a specimen folder |
| `npm run spec:ship -- …` | Ship from `.wip-aside/<id>/` (parallel-agent safe) |
| `npm run persona:pull` | Pull licence-gated Persona 5 assets into `public/persona/` |
| `npm run build:package` | Build `@hum2a/playground` |
| `npm run test:package` | Pack the library and test it in a clean project |
| `npm run deploy:prod` | Build + `wrangler pages deploy` (production only) |
| `npm run analyze` | Production build + bundle report |
| `npm run dev:showcase` | Kit showcase app under `examples/showcase` |

Deploy scripts are for maintainers. CI runs its own build and Pages deploy — see [Deploy](#deploy).

## Persona assets

`/persona` is a separate flashy experience (not monochrome archive chrome). It uses Humza’s **licensed** Persona 5 art, pulled from the private API at **build time** only — the browser never contacts that API (it only loads static `/persona/files/…` after deploy), and binaries are never committed.

```bash
# Optional for local full gallery / lightbox
# Run unit tests *before* this pull: a ready pull rewrites tracked
# `generated-paths.json`, and `assets.test.ts` expects placeholder mode.
export P5_ASSETS_KEY='your-key-here'   # GitHub Actions secret / local env — never commit
npm run persona:pull
```

| Detail | Behaviour |
| --- | --- |
| Script | `scripts/pull-persona-assets.mjs` (`npm run persona:pull`, also `prebuild`) |
| Output | `public/persona/files/` + `public/persona/index.json` (**gitignored**); `src/persona/data/generated-paths.json` is **tracked** and rewritten on each pull (restore / leave unstaged before committing docs-only work) |
| Auth | `Authorization: Bearer $P5_ASSETS_KEY` against the private assets API |
| Missing key | Exit 0 — on a clean checkout, placeholder frames from `src/persona/data/catalogue.json` |
| Ready pull + missing key | Keep the existing ready index (do not clobber during `prebuild`) |
| CI / Deploy | Both the pull step and the Build step receive `secrets.P5_ASSETS_KEY`; pulled files then ship as static Pages assets |

Hard rules: never print or commit the licence key; never commit asset images, models, or zips. Character imagery must come from Humza’s licensed files only.

## Testing

```bash
npm run lint
npm run typecheck
npm run test          # before persona:pull (placeholder generated-paths.json)
npm run spec:check
npm run build
npx playwright install chromium   # once per machine
npm run test:e2e
```

If you already ran `persona:pull`, restore `src/persona/data/generated-paths.json` to the repo’s placeholder state (or discard that local diff) before `npm run test`. Playwright smokes cover catalogue / detail / playground chrome, package docs, and `/persona` routes (`e2e/`). Package API or docs changes also need `npm run test:package`.

## Deploy

Cloudflare Pages project: **`playground`**. Config: [`wrangler.toml`](./wrangler.toml) (`pages_build_output_dir = "./dist"`).

| Surface | URL |
| --- | --- |
| Canonical | https://playground.humza.website |
| Pages hostname | https://playground.humza-butt.space |

Custom domains are attached in the Cloudflare dashboard — not via Worker `[[routes]]`.

[`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) on every push to `master` and on pull requests:

1. Unit tests + `spec:check`
2. `persona:pull` with `P5_ASSETS_KEY`
3. Site build (same secret on the Build step so `prebuild` does not wipe a ready pull)
4. `test:package` + Playwright e2e
5. Production Pages deploy on a push to `master` only. Pull requests stop after the tests. There is no Cloudflare preview deploy and no preview comment.

Secrets (Actions only): `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, optional `P5_ASSETS_KEY`. Do not rename them or retarget the Pages project.

Lint / typecheck / package build without deploy: [`.github/workflows/ci.yml`](./.github/workflows/ci.yml).

npm releases: Release Please + [docs/releasing.md](./docs/releasing.md). Do not publish from an agent laptop.

## Specimens

Add `src/specimens/library/<franchise>/<id>/`, import it from `src/specimens/registry/shards/<franchise>.ts`, and append the id to `src/specimens/registry/order.ts`. `src/specimens/index.ts` is a barrel only. Then run `npm run spec:check`.

Prefer `npm run spec:ship -- <id> --franchise <key> --export <camelName>` from `.wip-aside/<id>/` when several people are adding specimens. Use the pre-assigned `SPX-NNN` from `docs/catalogue/`. Full agent notes: [AGENTS.md](./AGENTS.md) · [CONTRIBUTING.md](./CONTRIBUTING.md).

## npm usage

```bash
npm install @hum2a/playground
```

```tsx
import { Button, Card } from '@hum2a/playground'
import '@hum2a/playground/styles.css'

export function Panel() {
  return (
    <Card title="Party">
      <Button variant="charge">Charge</Button>
    </Card>
  )
}
```

Catalogue data (React-free): `@hum2a/playground/specimens`. Agents: `node_modules/@hum2a/playground/llms.txt`, `catalog/index.json`, `npx playground specimen prompt <slug> --adapt`.

| Doc | Audience |
| --- | --- |
| [packages/playground/README.md](./packages/playground/README.md) | Install, lookup, embed |
| [packages/playground/llms.txt](./packages/playground/llms.txt) | Coding agents using the installed package |
| [packages/playground/docs/api.md](./packages/playground/docs/api.md) | Exports and data shapes |
| [packages/playground/docs/recipes.md](./packages/playground/docs/recipes.md) | Runnable examples |
| [llms.txt](./llms.txt) | Repository entry point for agents |
| [docs/README.md](./docs/README.md) | Map of the docs folder |
| [docs/releasing.md](./docs/releasing.md) | Versioning, trusted publishing, secrets |

## Related projects

| Project | What it is |
| --- | --- |
| [humza.website](https://humza.website) | Humza’s personal site |
| [p5.humza.website](https://p5.humza.website) | Licence-gated Persona 5 assets API + explorer |
| [`@hum2a/persona5-assets`](https://www.npmjs.com/package/@hum2a/persona5-assets) | Manifest, query API, and CLI (no binaries in the tarball) |
| [`@hum2a/playground`](https://www.npmjs.com/package/@hum2a/playground) | This archive’s React kit + specimen catalogue |

## License

[MIT](./LICENSE), copyright Humza Butt, 2026. Franchise names identify inspirations. They do not grant rights to third-party material. Licensed Persona 5 assets remain under their own terms and are never part of this git tree.
