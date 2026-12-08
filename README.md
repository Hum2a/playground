# Specimen Archive

Live site: **https://playground.humza-butt.space**

A static catalogue of portable motion artifacts — live sandboxed previews, recreation prompts, and a playground for exporting new specimens.

## Stack

- React 19 + Vite + TypeScript
- Cloudflare Pages (`playground`) → custom domain `playground.humza-butt.space`
- Config: [`wrangler.toml`](./wrangler.toml)

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Local Vite dev server |
| `npm run build` | Production build → `dist` |
| `npm run test` | Vitest unit tests |
| `npm run test:e2e` | Playwright smokes |
| `npm run spec:new -- <slug>` | Scaffold a specimen folder |
| `npm run spec:check` | Validate the specimen registry |
| `npm run deploy:preview` | Build + Wrangler Pages preview deploy |
| `npm run deploy:prod` | Build + Wrangler Pages production deploy |

## npm package

The site remains a private npm project. The separate [`@hum2a/playground` package](./packages/playground/README.md) builds from the same specimen registry, without changing the site build.

For integrations, start with the [LLM quickstart](./llms.txt), [API reference](./packages/playground/docs/api.md), or [recipes](./packages/playground/docs/recipes.md).

| Script | Purpose |
| --- | --- |
| `npm run build:package` | Build the ESM library and TypeScript declarations in `packages/playground/dist` |
| `npm run pack:package` | Build and write an installable `.tgz` to the repo root |
| `npm run test:package` | Pack, install into a clean temp project, check every specimen in Node, type-check imports, and test a bundled embed in Chromium |

To run the package checks locally, use Node 22.12+ (or a newer supported release), `npm ci`, and `npx playwright install chromium`.

The Cloudflare site build also serves the package guides from `/llms.txt`, using the same documentation files as the npm tarball.

### First release

1. Confirm the npm account can publish under `@hum2a`, and check that the name and version are available. Decide what license or usage terms apply and review whether all bundled specimens can be redistributed. The package is currently marked `UNLICENSED`.
2. Update the package version and [changelog](./packages/playground/CHANGELOG.md) as needed. Run `npm run test:package` and `npm run pack:package` from the release commit.
3. With the account authorised for the scope, review the resulting tarball and run `npm publish ./hum2a-playground-0.1.0.tgz --access public` (adjust the filename for the version).
4. Verify `npm view @hum2a/playground@0.1.0` and install that exact version from the registry in a fresh consumer project.

CI verifies the artifact but does not publish it. Don't publish the root website package.

## Specimens

Add a folder under `src/specimens/`, register it in `src/specimens/index.ts`, run `npm run spec:check`.

See [`docs/design-spec.md`](./docs/design-spec.md) and [`AGENTS.md`](./AGENTS.md).
