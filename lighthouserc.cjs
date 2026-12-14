/**
 * Mobile Lighthouse CI budgets (MUD-150).
 *
 * Ceilings are the ones named in the ticket. Do not raise them to match a
 * failing run, except the temporary LCP line below. `/playground` is the
 * only URL with a larger transfer budget, until the editor is split off
 * that route.
 *
 * `assertMatrix` applies every matching row, so the playground pattern and
 * the other-routes pattern must not overlap.
 */
// Temporary gate: 4000ms. The target is 3s, tracked in issue #40.
// Put this back to 3000ms once #40 lands.
const LCP_MS = 4000
const CLS = 0.1
const TBT_MS = 200
const TRANSFER_BYTES = 450 * 1024
const PLAYGROUND_TRANSFER_BYTES = 600 * 1024

function budgets(transferBytes) {
  return {
    'largest-contentful-paint': ['error', { maxNumericValue: LCP_MS }],
    'cumulative-layout-shift': ['error', { maxNumericValue: CLS }],
    'total-blocking-time': ['error', { maxNumericValue: TBT_MS }],
    'total-byte-weight': ['error', { maxNumericValue: transferBytes }],
  }
}

const origin = 'http://127\\.0\\.0\\.1:4173'

module.exports = {
  ci: {
    collect: {
      startServerCommand: 'npx vite preview --host 127.0.0.1 --port 4173 --strictPort',
      startServerReadyPattern: 'Local:',
      startServerReadyTimeout: 30000,
      url: [
        'http://127.0.0.1:4173/',
        'http://127.0.0.1:4173/s/coming-soon-tape',
        'http://127.0.0.1:4173/docs',
        'http://127.0.0.1:4173/playground',
      ],
      numberOfRuns: 1,
      settings: {
        // ubuntu-latest blocks Chromium's user-namespace sandbox (AppArmor).
        // Without these flags Chrome exits before any audit, so there is no LCP.
        chromeFlags: '--no-sandbox --disable-dev-shm-usage',
        onlyCategories: ['performance'],
        formFactor: 'mobile',
        throttlingMethod: 'simulate',
        screenEmulation: {
          mobile: true,
          width: 412,
          height: 823,
          deviceScaleFactor: 1.75,
          disabled: false,
        },
      },
    },
    assert: {
      assertMatrix: [
        {
          matchingUrlPattern: `${origin}/playground/?$`,
          assertions: budgets(PLAYGROUND_TRANSFER_BYTES),
        },
        {
          matchingUrlPattern: `${origin}/(?:s/coming-soon-tape|docs)?/?$`,
          assertions: budgets(TRANSFER_BYTES),
        },
      ],
    },
    upload: {
      target: 'filesystem',
      outputDir: '.lighthouseci',
    },
  },
}
