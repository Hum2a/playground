# Releasing `@hum2a/playground`

The site and the library version separately. The root `package.json` is private and must not be published. `@hum2a/playground` lives in `packages/playground`.

A publish runs in the Release Please job when that workflow creates a GitHub Release, when someone starts **Publish package** from the Actions tab, or when a GitHub Release is published by a person. A release created with the default `GITHUB_TOKEN` does not start another workflow, so Release Please publishes in the same job instead of waiting for `publish.yml`. The manual cut in `publish.yml` still publishes before it creates its own release, and that release does not start a second run. Both publish paths refuse a version that is already on npm.

## Versioning

[release-please](https://github.com/googleapis/release-please) watches `master` (`.github/workflows/release-please.yml`). It opens a release pull request from [Conventional Commits](https://www.conventionalcommits.org/) that touch `packages/playground`:

| Commit | Version bump |
| --- | --- |
| `fix:` | patch |
| `feat:` | minor |
| `feat!:` or `BREAKING CHANGE:` | major |

The package version in git is `0.3.0` (`.release-please-manifest.json`). Release Please treats that version as already released. Later conventional commits that touch `packages/playground` open the next release pull request. Do not publish from a feature pull request. When that pull request merges, `.github/workflows/release-please.yml` creates the GitHub Release and publishes `@hum2a/playground`.

Site-only commits (chrome, docs, catalogue checklists) do not need a package bump. Record those in the root [CHANGELOG.md](../CHANGELOG.md). The package changelog is `packages/playground/CHANGELOG.md`, and release-please maintains it after the first release PR.

## Publish workflow

`release-please.yml` publishes after the `rp` step. The action is `googleapis/release-please-action@v5` with the manifest in `release-please-config.json`. The only package path is `packages/playground`, which is not the repository root, so the step output is `packages/playground--release_created` (unprefixed `release_created` is set only for path `.`). When that output is `true`, the job checks out the push, installs with `npm ci`, upgrades npm to 11.5.1 or newer, builds the package, refuses a version already on npm, and runs `npm publish --access public --provenance`.

`publish.yml` has two jobs.

**Actions tab (`workflow_dispatch`).** Choose `bump` (`patch`, `minor`, or `major`; default `patch`). `dry_run` (default off) runs the checks and the version bump, then stops before publish and push. A real run checks out `master` with full history, installs with `npm ci`, upgrades npm to 11.5.1 or newer, runs lint, typecheck, and unit tests, builds the package, then bumps `packages/playground/package.json` and `.release-please-manifest.json`. It builds the package again so the catalogue index and `llms-full.txt` carry the new version. It fails if the tree is dirty, the tag already exists, or that version is already on npm. It pushes the commit and `vX.Y.Z` tag to `master` before `npm publish --access public --provenance`. A rejected push is retried once after a rebase when `master` did not change the version files. If that push still fails, nothing is published. It then creates a GitHub Release with generated notes.

The push and the release use the default `GITHUB_TOKEN`. Events that token causes do not start another workflow, so the new release does not run the release job again. A release you create in the GitHub UI still does.

**Release published.** The release job checks out that tag, builds the package, refuses a version that is already on npm, and publishes the same way. It does not bump.

Trusted publishing is the default. `publish.yml` and `release-please.yml` both have `id-token: write`. If the `NPM_TOKEN` secret is set, each publish step passes it as `NODE_AUTH_TOKEN`. If the secret is empty, the step unsets `NODE_AUTH_TOKEN` so npm can use OIDC.

If `master` rejects pushes from GitHub Actions, the cut job fails at the push. Allow the Actions token to push to `master`, or the version commit never lands.

### Trusted publisher (preferred)

On npm, open `@hum2a/playground` → **Trusted Publisher** and add one publisher per workflow. Same organization, repository, and empty environment:

| Field | `publish.yml` | `release-please.yml` |
| --- | --- | --- |
| Organization or user | `Hum2a` | `Hum2a` |
| Repository | `playground` | `playground` |
| Workflow filename | `publish.yml` | `release-please.yml` |
| Environment | leave empty | leave empty |

npm must allow the package name for that GitHub user before the first publish. Provenance requires the repository to stay public.

### Token fallback

Create a granular npm access token that can publish `@hum2a`, then add it as the Actions secret `NPM_TOKEN`. Do not put the token in the repo. The workflow does not print it.

The root package stays private. Do not point this workflow at the repository root.

## Secrets this repo uses

| Secret | Workflow | Required for |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | `.github/workflows/deploy.yml` only | Pages deploy. Do not rename it or retarget that workflow. |
| `CLOUDFLARE_ACCOUNT_ID` | `.github/workflows/deploy.yml` only | Pages deploy. |
| `P5_ASSETS_KEY` | `.github/workflows/ci.yml`, `.github/workflows/deploy.yml` | Optional. Licence key for build-time Persona asset pull into gitignored `public/persona/`. Pass it to both the pull step and the Build step so `prebuild` does not wipe a ready pull. Missing key on a fresh pull → placeholder `/persona` UI; an existing ready pull is preserved. |
| `NPM_TOKEN` | `.github/workflows/publish.yml`, `.github/workflows/release-please.yml` | Optional. Set it only if trusted publishing is not configured for that workflow. |

CI (`.github/workflows/ci.yml`) uses the default `GITHUB_TOKEN`, plus optional `P5_ASSETS_KEY` for the Persona pull. Release Please still uses `GITHUB_TOKEN` to open pull requests and create the GitHub Release. The publish steps use OIDC, or `NPM_TOKEN` when that secret is set. Publish workflows do not use the Cloudflare or Persona secrets.

`deploy.yml` listens for pushes to `master` and for pull requests. Production deploy runs only on a push to `master`. The Cloudflare secrets, `P5_ASSETS_KEY`, and the Pages project stay as they are.
