# Security

## Supported surface

The Specimen Archive is a static site. It has no accounts and no server API. The npm package `@hum2a/playground` returns React components, source strings, and iframe attributes. Specimen scripts do not execute until a page renders them in a sandboxed frame. Native kit components render in the host page and do not load specimen scripts. `SpecimenEmbed` loads them only in its sandboxed frame.

`/persona` is a client-rendered gallery that serves **build-time** licensed assets from `public/persona/` when a pull succeeded (those files then ship as static Pages assets). On a clean checkout without the key, it shows placeholders; an existing ready pull is preserved. The licence key never ships to the browser.

## Reporting a vulnerability

Please use [GitHub private vulnerability reporting](https://github.com/Hum2a/playground/security/advisories/new).

Do not open a public issue for a vulnerability that is not yet fixed. Include the route or package version, what you expected, and what happened. Please give the maintainer time to answer before writing about it elsewhere.

## Out of scope

- Specimens that animate, loop, or use loud colour inside their sandbox. That is the product.
- Cloudflare or npm account takeover that does not involve this repository's code. Report those to the vendor.

## Secrets

Do not commit tokens, licence keys, or pulled asset binaries.

| Secret | Where it belongs |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | GitHub Actions (Deploy) |
| `CLOUDFLARE_ACCOUNT_ID` | GitHub Actions (Deploy) |
| `P5_ASSETS_KEY` | GitHub Actions (CI / Deploy pull + build) and local env for full `/persona` assets |
| `NPM_TOKEN` | Optional; preferred path is npm trusted publishing |

Those values belong in GitHub Actions secrets only, except `P5_ASSETS_KEY`, which may also be set in a local shell session. Never commit them to the repo, print them in logs, or put them in commit messages. See [docs/releasing.md](./docs/releasing.md) and the Persona assets section in [README.md](./README.md).
