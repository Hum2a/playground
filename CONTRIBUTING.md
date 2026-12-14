# Contributing

The archive is a static site. Specimens live in git. There is no CMS.

## Setup

Node 22.22.2 or newer. Node 24.15+ and Node 26+ also work.

```bash
npm ci
npm run dev
```

Before a pull request:

```bash
npm run lint
npm run typecheck
npm run test
npm run spec:check
npm run build
```

Playwright (`npm run test:e2e`) needs Chromium and WebKit: `npx playwright install chromium webkit`. Desktop smokes stay on the `chromium` project. `e2e/mobile.spec.ts` covers 320×568, 375×812, 390×844, 412×915, and a 768×1024 tablet on both browsers (no horizontal scroll, header fits, 44px primary controls). Known layout bugs are allow-listed in that file; name the offending element if you add a row, and do not widen the list to hide a new regression. Pull requests run the suite from `.github/workflows/ci.yml`. Package changes also need `npm run test:package`.

### Persona assets (optional locally)

`/persona` galleries need licensed art pulled at build time. Without `P5_ASSETS_KEY`, a clean checkout builds in placeholder mode; an existing ready pull is preserved.

```bash
export P5_ASSETS_KEY='your-key-here'   # never commit; never print in logs
npm run persona:pull
```

Run `npm run test` before the pull (or restore `src/persona/data/generated-paths.json` afterward) — unit tests expect placeholder mode.

Output lands in `public/persona/` (gitignored). CI and Deploy pass the same secret to both the pull step and the Build step so `prebuild` does not wipe a ready pull. See [AGENTS.md](./AGENTS.md) and `.cursor/rules/57_persona.mdc`.

## Adding a specimen

1. Scaffold with `npm run spec:new -- <slug> --franchise <key>`, or build under `.wip-aside/<id>/` and run `npm run spec:ship -- <id> --franchise <key> --export <camelName>`.
2. Put the folder in `src/specimens/library/<franchise>/<id>/`. The franchise matches `inspiredBy`, or `original`.
3. Import it from `src/specimens/registry/shards/<franchise>.ts` and append the id to `src/specimens/registry/order.ts`. `src/specimens/index.ts` is a barrel. Do not grow it into a mega import list, and do not use `import.meta.glob`.
4. Use the pre-assigned `SPX-NNN` from the matching checklist in `docs/catalogue/`. See [AGENTS.md](./AGENTS.md).
5. Specimen CSS ships verbatim. Do not prefix it to fit the site. Include both `prefers-reduced-motion: reduce` and `[data-force-reduced-motion="true"]`.
6. Mark the checklist row `[x]` in the same change, including the shipped table and the progress counts.
7. `npm run spec:check` must pass.

Do not edit another specimen's CSS to satisfy the chrome. Previews render in an iframe with `sandbox="allow-scripts"` only.

## Package changes

If you change the public API, update `packages/playground/docs/api.md`, `packages/playground/docs/recipes.md`, and `packages/playground/llms.txt` together, then run `npm run test:package`.

Use a Conventional Commit when the change should release the package: `feat:`, `fix:`, or `feat!:`. Site-only work can use an ordinary sentence. See [docs/releasing.md](./docs/releasing.md).

## Performance budgets

Mobile Lighthouse budgets for pull requests are in [docs/performance-budgets.md](docs/performance-budgets.md). `.github/workflows/lighthouse.yml` builds the site, serves `dist`, and runs Lighthouse CI. It does not deploy and does not need a secret.

Do not raise a budget so the job goes green. If a run is already over the ceiling, record the measured LCP, CLS, TBT, and transfer in that doc and in the pull request. The playground route's transfer ceiling is 600 KiB until the editor is split out; every other gated route is 450 KiB. The LCP gate is temporarily 4s so the check can land; the target is 3s (the top of the 2.5–3s band), tracked in issue #40, and the budget should go back to 3000ms once #40 lands. CLS fails above 0.1. TBT fails above 200ms.

## What not to do

- Do not publish to npm from a laptop unless you are cutting the release described in `docs/releasing.md`.
- Do not change `.github/workflows/deploy.yml` secrets (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `P5_ASSETS_KEY`) or its Pages target.
- Do not add a Cloudflare Pages preview deploy, a pull-request preview comment, or `deploy:preview`. Production deploy stays a push to `master`. Do not delete existing preview deployments.
- Do not commit `P5_ASSETS_KEY`, asset images, models, or zips under `public/persona/`.
- Do not add accounts, a database, or a Workers API.

The project is [MIT](./LICENSE), copyright Humza Butt, 2026. Issues: use the bug or feature template. Vulnerabilities: see [SECURITY.md](./SECURITY.md).
