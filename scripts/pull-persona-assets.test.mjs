import { spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const generatedPath = path.join(root, 'src/persona/data/generated-paths.json')
const indexPath = path.join(root, 'public/persona/index.json')
const sampleFile = path.join(
  root,
  'public/persona/files/test-clobber-guard.webp',
)

const PLACEHOLDER = {
  ready: false,
  reason: 'placeholder-default',
  paths: {},
}

/** Snapshot whatever the workspace had so `npm test` cannot change the next build’s mode. */
let priorGenerated = null
let priorIndex = null
let priorGeneratedExisted = false
let priorIndexExisted = false

function runPull(extraEnv = {}) {
  const env = { ...process.env }
  for (const [k, v] of Object.entries(extraEnv)) {
    if (v === undefined) delete env[k]
    else env[k] = v
  }
  if (!('P5_ASSETS_KEY' in extraEnv)) delete env.P5_ASSETS_KEY
  return spawnSync('node', ['scripts/pull-persona-assets.mjs'], {
    cwd: root,
    env,
    encoding: 'utf8',
  })
}

function restorePriors() {
  if (priorGeneratedExisted && priorGenerated != null) {
    writeFileSync(generatedPath, priorGenerated)
  } else {
    writeFileSync(generatedPath, JSON.stringify(PLACEHOLDER, null, 2) + '\n')
  }
  if (priorIndexExisted && priorIndex != null) {
    writeFileSync(indexPath, priorIndex)
  } else if (existsSync(indexPath) && !priorIndexExisted) {
    rmSync(indexPath, { force: true })
  }
  rmSync(sampleFile, { force: true })
}

beforeAll(() => {
  priorGeneratedExisted = existsSync(generatedPath)
  priorIndexExisted = existsSync(indexPath)
  priorGenerated = priorGeneratedExisted
    ? readFileSync(generatedPath, 'utf8')
    : null
  priorIndex = priorIndexExisted ? readFileSync(indexPath, 'utf8') : null
})

afterAll(() => {
  restorePriors()
})

describe('pull-persona-assets.mjs', () => {
  it('exits cleanly without P5_ASSETS_KEY and writes placeholder index', () => {
    writeFileSync(generatedPath, JSON.stringify(PLACEHOLDER, null, 2))
    rmSync(sampleFile, { force: true })
    // Ensure no stale ready files make hasUsablePull true.
    const result = runPull()
    expect(result.status).toBe(0)
    expect(result.stdout).toMatch(/missing-key|P5_ASSETS_KEY missing/i)
    expect(existsSync(indexPath)).toBe(true)
    const index = JSON.parse(readFileSync(indexPath, 'utf8'))
    expect(index.ready).toBe(false)
    expect(index.reason).toBe('missing-key')
    restorePriors()
  })

  it('does not clobber an existing ready pull when the key is missing', () => {
    mkdirSync(path.dirname(sampleFile), { recursive: true })
    writeFileSync(sampleFile, 'webp-placeholder')
    const ready = {
      ready: true,
      reason: 'ok',
      paths: {
        'test-asset': '/persona/files/test-clobber-guard.webp',
      },
      generatedAt: '2026-01-01T00:00:00.000Z',
    }
    writeFileSync(generatedPath, JSON.stringify(ready, null, 2))
    writeFileSync(
      indexPath,
      JSON.stringify({ ready: true, reason: 'ok', assets: [] }, null, 2),
    )

    const result = runPull()
    expect(result.status).toBe(0)
    expect(result.stdout).toMatch(/keeping existing ready pull/i)

    const generated = JSON.parse(readFileSync(generatedPath, 'utf8'))
    expect(generated.ready).toBe(true)
    expect(generated.paths['test-asset']).toBe(
      '/persona/files/test-clobber-guard.webp',
    )
    const index = JSON.parse(readFileSync(indexPath, 'utf8'))
    expect(index.ready).toBe(true)
    restorePriors()
  })
})
