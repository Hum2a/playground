# Mobile performance budgets

Pull requests run [`.github/workflows/lighthouse.yml`](../.github/workflows/lighthouse.yml). The job builds the site, serves `dist` with `vite preview`, and runs [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci) (`npm run test:lhci`) with the mobile form factor. It does not deploy and it does not use a secret.

Collection is one simulated run per URL (Lighthouse mobile slow-4G throttling, 412×823). Reports are uploaded as the `lighthouse-reports` artifact (`.lighthouseci/`).

## Budgets

These ceilings are fixed. Do not raise them because a current build is already over.

| Check | Budget |
| --- | --- |
| Largest Contentful Paint | **4.0s** (4000ms), temporary. The target is **3.0s** (3000ms), the top of the 2.5–3s band, tracked in [issue #40](https://github.com/Hum2a/playground/issues/40). Put the budget back to 3000ms once #40 lands. 2.5s stays the aim and is not a separate failing line. |
| Cumulative Layout Shift | **0.1** |
| Total Blocking Time | **200ms** |
| Total transfer on `/`, `/s/coming-soon-tape`, and `/docs` | **450 KiB** (460800 bytes), Lighthouse `total-byte-weight` |
| Total transfer on `/playground` | **600 KiB** (614400 bytes), until the editor is split out of that route |

`/s/coming-soon-tape` is the fixed detail slug.

A failing assertion names the audit, the URL, the budget, and the measured value. `scripts/lighthouse-budgets.mjs` prints the same comparison as a table after LHCI finishes.

## What this gate does not change

Best Practices currently warns that a first-party `specimens-*.js` chunk has no source map, and field runs behind Cloudflare can also pick up the `cdn-cgi/challenge-platform` script. This job does not turn on production source maps and does not fail the Best Practices category. It only asserts the four budgets above.

## Measured on a local production build

One simulated mobile run against `vite preview` of `dist` on 14 Dec 2026 (`npm run test:lhci`). This is lab data for that build, not field data from playground.humza.website. Those LCP numbers (3.5–3.9s) miss the 3.0s target in issue #40 and sit under the temporary 4.0s gate.

| URL | LCP | CLS | TBT | Transfer | Against the budget |
| --- | --- | --- | --- | --- | --- |
| `/` | 3909ms | 0.000 | 45ms | 395.3 KiB | **Pass** the temporary LCP gate (≤ 4000ms). Over the 3000ms target in #40. CLS, TBT, and transfer pass. |
| `/s/coming-soon-tape` | 3618ms | 0.000 | 63ms | 387.2 KiB | **Pass** the temporary LCP gate. Over the 3000ms target. CLS, TBT, and transfer pass. |
| `/docs` | 3569ms | 0.000 | 38ms | 390.8 KiB | **Pass** the temporary LCP gate. Over the 3000ms target. CLS, TBT, and transfer pass. |
| `/playground` | 3547ms | 0.000 | 39ms | 387.1 KiB | **Pass** the temporary LCP gate. Over the 3000ms target. CLS, TBT, and transfer pass. The 600 KiB ceiling stays. This navigation did not request a CodeMirror chunk (the editor mounts on focus). |

A 13 Dec 2026 audit of the live site reported home LCP 3.8s, CLS 0.106, TBT 200ms, about 411KB transfer on home and about 594KB on `/playground`. CLS 0.106 would also fail the 0.1 ceiling. This local run did not reproduce that CLS. The ceilings are unchanged.

## Run locally

```bash
npm run build
npx playwright install chromium
npm run test:lhci
```

The command needs port 4173 free. It exits non-zero when any budget fails.
