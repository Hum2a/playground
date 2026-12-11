# Specimen Archive

[![CI](https://github.com/Hum2a/playground/actions/workflows/ci.yml/badge.svg)](https://github.com/Hum2a/playground/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@hum2a/playground)](https://www.npmjs.com/package/@hum2a/playground)
[![unpacked size](https://img.shields.io/npm/unpacked-size/@hum2a/playground)](https://www.npmjs.com/package/@hum2a/playground)
[![license](https://img.shields.io/badge/license-MIT-blue)](./LICENSE)

![Specimen Archive](public/og.png)

A static catalogue of portable motion artifacts. Every plate is a sandboxed preview plus a recreation prompt. The chrome stays monochrome, in light and dark, so the specimens stay the colour.

**Live site:** [playground.humza.website](https://playground.humza.website)

The Cloudflare Pages project is `playground`. `wrangler.toml` also records `playground.humza-butt.space` as a Pages hostname. Custom domains are attached in the dashboard, not in the deploy workflow.

## Features

- Catalogue with facet filters, inspiration, search, and four plate densities, synced to the URL.
- Detail page with a live preview, playback controls, and Spec / Markup / Styles / Contract / Prompt.
- Playground for HTML, CSS, and JS, with local drafts, a share link, and a zip export.
- Reduced motion: previews stay still until Play, and chrome transitions drop out.
- npm package `@hum2a/playground`: React kit, catalogue data, and every specimen’s source and prompts.

## Screenshots

| Catalogue | Phone | Light |
| --- | --- | --- |
| ![Catalogue on a desktop](docs/media/catalogue-desktop.png) | ![Catalogue on a phone](docs/media/catalogue-mobile.png) | ![Catalogue in the light theme](docs/media/catalogue-light.png) |

## Install

The website is a private npm project. Node 22.22.2 or newer. Node 24.15+ and Node 26+ also work.

```bash
git clone https://github.com/Hum2a/playground.git
cd playground
npm ci
npm run dev
```

Open the URL Vite prints. `npm run build` writes the site to `dist`.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run typecheck` | `tsc -b` |
| `npm run lint` | oxlint (specimen `demo.js` and `scripts/ephemeral` are ignored) |
| `npm run test` | Vitest |
| `npm run test:e2e` | Playwright smokes. Needs `npx playwright install chromium` |
| `npm run build` | Typecheck and production site build |
| `npm run spec:check` | Validate the specimen registry |
| `npm run spec:new -- <slug>` | Scaffold a specimen folder |
| `npm run build:package` | Build `@hum2a/playground` |
| `npm run test:package` | Pack the library and test it in a clean project |

Deploy scripts stay in `package.json`. They are not part of CI. See [CONTRIBUTING.md](./CONTRIBUTING.md).

## Quick start

| Path | What you get |
| --- | --- |
| `/` | Filter and search the catalogue. On a narrow screen the facet list starts closed. |
| `/s/:id` | One specimen. An unknown id explains the miss. |
| `/playground` | Edit against the same preview harness. |
| `/about` | What the archive is, and what it is not. |

Light and dark follow the system until you choose. The choice is stored in this browser as `archive-theme`.

## npm usage

The library is ESM. React and react-dom are peer dependencies of the component kit and are not bundled. Catalogue data is also available from `@hum2a/playground/specimens` without importing React. Build a tarball with `npm run pack:package` to try a version that is not published yet.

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

With Tailwind v4, import the stylesheet after Tailwind. Without Tailwind, the same CSS file is enough. See the package README.

```ts
import { getSpecimen, resolvePayload, specimens } from '@hum2a/playground'

const specimen = getSpecimen('SPX-2950') // or 'blink-selection'
if (specimen) {
  const { files, spec, contract } = await resolvePayload(specimen)
  // files.html, files.css, and optional files.js are standalone source.
}

const loops = specimens.filter((entry) => entry.facets.kind === 'loop')
```

Keep specimen previews in an iframe with `sandbox="allow-scripts"` only. The package README has the embed snippet.

Coding agents in a consumer repo should read `node_modules/@hum2a/playground/llms.txt`, search `catalog/index.json`, and open `catalog/specimens/<slug>.md` for that specimen’s adapt prompt and source. `@hum2a/playground/catalog` exposes `searchSpecimens` and `getSpecimenPrompt` without React. `npx playground specimen prompt <slug> --adapt` prints the same prompt.

| Doc | Who it is for |
| --- | --- |
| [packages/playground/README.md](./packages/playground/README.md) | Install, lookup, embed |
| [packages/playground/llms.txt](./packages/playground/llms.txt) | Coding agents using the installed package |
| [packages/playground/docs/api.md](./packages/playground/docs/api.md) | Exports and data shapes |
| [packages/playground/docs/recipes.md](./packages/playground/docs/recipes.md) | Runnable examples |
| [llms.txt](./llms.txt) | Repository entry point for agents |
| [docs/README.md](./docs/README.md) | Map of the docs folder |
| [docs/releasing.md](./docs/releasing.md) | Versioning, trusted publishing, secrets |

The package version is `packages/playground/package.json`. The badge above reads the version on npm. Publishing does not run from this README.

## Releasing

Release Please (`.github/workflows/release-please.yml`) opens the release pull request. When that pull request merges and Release Please creates the GitHub Release, the same job publishes `@hum2a/playground`. The release is created with the default `GITHUB_TOKEN`, which does not start `publish.yml`.

You can also cut a release from the Actions tab: open **Publish package** (`publish.yml`), choose `patch`, `minor`, or `major` (default `patch`), and run it. Turn on **dry run** to bump and check without publishing or pushing. A real run checks out `master`, installs, lints, typechecks, tests, builds the package, bumps `packages/playground`, publishes to npm with provenance, pushes the commit and tag to `master`, and opens a GitHub Release. That release is created with the workflow token, so it does not start a second publish. Creating a release by hand still runs the same workflow’s release job. Both paths refuse a version that is already on npm.

One-time setup on [npmjs.com](https://www.npmjs.com/package/@hum2a/playground): package **Settings → Trusted publisher → GitHub Actions**. Organization or user `Hum2a`, repository `playground`, workflow filenames `publish.yml` and `release-please.yml` (one publisher each). Leave the environment empty. Details are in [docs/releasing.md](./docs/releasing.md).

## Specimens

Add `src/specimens/library/<franchise>/<id>/`, import it from `src/specimens/registry/shards/<franchise>.ts`, and append the id to `src/specimens/registry/order.ts`. `src/specimens/index.ts` is a barrel only. Then run `npm run spec:check`.

Prefer `npm run spec:ship -- <id> --franchise <key> --export <camelName>` from `.wip-aside/<id>/` when several people are adding specimens. The id, franchise, and export name are required.

## License

[MIT](./LICENSE), copyright Humza Butt, 2026. Franchise names identify inspirations. They do not grant rights to third-party material.
