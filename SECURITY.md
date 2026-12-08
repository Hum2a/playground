# Security

## Supported surface

The Specimen Archive is a static site. It has no accounts and no server API. The npm package `@hum2a/playground` returns source strings and iframe attributes. It does not execute specimen scripts until a page renders them.

## Reporting a vulnerability

Please use [GitHub private vulnerability reporting](https://github.com/Hum2a/playground/security/advisories/new).

Do not open a public issue for a vulnerability that is not yet fixed. Include the route or package version, what you expected, and what happened. Please give the maintainer time to answer before writing about it elsewhere.

## Out of scope

- Specimens that animate, loop, or use loud colour inside their sandbox. That is the product.
- A missing open-source license. See [LICENSE](./LICENSE).
- Cloudflare or npm account takeover that does not involve this repository's code. Report those to the vendor.

## Secrets

Do not commit tokens. Deploy uses `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`. Publishing may use `NPM_TOKEN` if trusted publishing is not configured. Those values belong in GitHub Actions secrets only. See [docs/releasing.md](./docs/releasing.md).
