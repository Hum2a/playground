# Releasing `@hum2a/playground`

The site and the library version separately. The root `package.json` is private and must not be published. `@hum2a/playground` lives in `packages/playground`.

Nothing in CI publishes. A publish runs only when a GitHub Release is published.

## Versioning

[release-please](https://github.com/googleapis/release-please) watches `master` (`.github/workflows/release-please.yml`). It opens a release pull request from [Conventional Commits](https://www.conventionalcommits.org/) that touch `packages/playground`:

| Commit | Version bump |
| --- | --- |
| `fix:` | patch |
| `feat:` | minor |
| `feat!:` or `BREAKING CHANGE:` | major |

The current package is `0.1.0` and has not been published. Review the first release pull request before merging it. Merging it creates a GitHub Release and a tag. That release triggers `.github/workflows/publish.yml`.

Site-only commits (chrome, docs, catalogue checklists) do not need a package bump. Record those in the root [CHANGELOG.md](../CHANGELOG.md). The package changelog is `packages/playground/CHANGELOG.md`, and release-please maintains it after the first release PR.

## Publish workflow

`publish.yml` checks out the release tag, runs `npm run build:package`, and runs `npm publish --access public --provenance` inside `packages/playground`.

Trusted publishing is the default. The workflow has `id-token: write`. If the `NPM_TOKEN` secret is set, the workflow uses that token instead. If the secret is empty, it unsets `NODE_AUTH_TOKEN` so npm can use OIDC.

### Trusted publisher (preferred)

On npm, open `@hum2a/playground` → **Trusted Publisher** and add:

| Field | Value |
| --- | --- |
| Organization or user | `Hum2a` |
| Repository | `playground` |
| Workflow filename | `publish.yml` |
| Environment | leave empty |

npm must allow the package name for that GitHub user before the first publish. Provenance requires the repository to stay public.

### Token fallback

Create a granular npm access token that can publish `@hum2a`, then add it as the Actions secret `NPM_TOKEN`. Do not put the token in the repo. The workflow does not print it.

The root package stays private. Do not point this workflow at the repository root.

## Secrets this repo uses

| Secret | Workflow | Required for |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | `.github/workflows/deploy.yml` only | Pages deploy. Do not rename it or retarget that workflow. |
| `CLOUDFLARE_ACCOUNT_ID` | `.github/workflows/deploy.yml` only | Pages deploy. |
| `NPM_TOKEN` | `.github/workflows/publish.yml` | Optional. Set it only if trusted publishing is not configured. |

CI (`.github/workflows/ci.yml`) and release-please use the default `GITHUB_TOKEN` only. They do not need Cloudflare or npm secrets.

`deploy.yml` still listens for pushes to `main` and for pull requests. The repository default branch is `master`. Those are different branches. This document does not change that workflow.
