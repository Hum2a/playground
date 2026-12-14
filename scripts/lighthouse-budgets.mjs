/**
 * Runs Lighthouse CI (mobile budgets in lighthouserc.cjs) and prints a
 * measured-vs-budget table. Exits with LHCI's status so a blown budget fails
 * the job. Chrome comes from Playwright's Chromium build.
 */
import { spawnSync } from 'node:child_process'
import { readdir, readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const BUDGETS = {
  // Temporary gate: 4000ms. The target is 3s, tracked in issue #40.
  // Put this back to 3000ms once #40 lands.
  lcpMs: 4000,
  cls: 0.1,
  tbtMs: 200,
  transfer: 450 * 1024,
  playgroundTransfer: 600 * 1024,
}

const chromePath = chromium.executablePath()
const result = spawnSync(
  'npx',
  ['lhci', 'autorun', `--collect.chromePath=${chromePath}`],
  { stdio: 'inherit' },
)

await printSummary()

if (result.error) {
  console.error(result.error.message)
  process.exit(1)
}
process.exit(result.status ?? 1)

async function printSummary() {
  let files = []
  try {
    files = await readdir('.lighthouseci')
  } catch {
    console.error('\nNo .lighthouseci reports were written.')
    return
  }

  const rows = []
  const seen = new Set()
  for (const file of files) {
    if (!file.endsWith('.json')) continue
    const raw = await readFile(`.lighthouseci/${file}`, 'utf8')
    let json
    try {
      json = JSON.parse(raw)
    } catch {
      continue
    }
    if (!json?.audits || !json.finalUrl) continue
    const path = new URL(json.finalUrl).pathname || '/'
    if (seen.has(path)) continue
    seen.add(path)
    const lcp = num(json, 'largest-contentful-paint')
    const cls = num(json, 'cumulative-layout-shift')
    const tbt = num(json, 'total-blocking-time')
    const bytes = num(json, 'total-byte-weight')
    const transferBudget = path === '/playground' ? BUDGETS.playgroundTransfer : BUDGETS.transfer
    const fails = []
    if (lcp > BUDGETS.lcpMs) fails.push(`LCP ${Math.round(lcp)}ms > ${BUDGETS.lcpMs}ms`)
    if (cls > BUDGETS.cls) fails.push(`CLS ${cls.toFixed(3)} > ${BUDGETS.cls}`)
    if (tbt > BUDGETS.tbtMs) fails.push(`TBT ${Math.round(tbt)}ms > ${BUDGETS.tbtMs}ms`)
    if (bytes > transferBudget) {
      fails.push(`transfer ${kib(bytes)} > ${kib(transferBudget)}`)
    }
    rows.push({ path, lcp, cls, tbt, bytes, fails })
  }

  if (rows.length === 0) return

  console.log('\nMobile Lighthouse (simulated, 1 run) vs budgets')
  console.log('LCP ≤ 4000ms (temporary; target 3000ms, issue #40) · CLS ≤ 0.1 · TBT ≤ 200ms · transfer ≤ 450 KiB (playground ≤ 600 KiB)')
  for (const row of rows.sort((a, b) => a.path.localeCompare(b.path))) {
    const status = row.fails.length === 0 ? 'PASS' : `FAIL ${row.fails.join('; ')}`
    console.log(
      `${row.path.padEnd(24)} LCP ${Math.round(row.lcp).toString().padStart(5)}ms  CLS ${row.cls.toFixed(3)}  TBT ${Math.round(row.tbt).toString().padStart(4)}ms  ${kib(row.bytes).padStart(10)}  ${status}`,
    )
  }
}

function num(lhr, id) {
  const value = lhr.audits[id]?.numericValue
  return typeof value === 'number' ? value : Number.NaN
}

function kib(bytes) {
  return `${(bytes / 1024).toFixed(1)} KiB`
}
