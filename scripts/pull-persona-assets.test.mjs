import { spawnSync } from 'node:child_process'
import { readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

describe('pull-persona-assets.mjs', () => {
  it('exits cleanly without P5_ASSETS_KEY and writes placeholder index', () => {
    const env = { ...process.env }
    delete env.P5_ASSETS_KEY
    const result = spawnSync('node', ['scripts/pull-persona-assets.mjs'], {
      cwd: root,
      env,
      encoding: 'utf8',
    })
    expect(result.status).toBe(0)
    expect(result.stdout).toMatch(/missing-key|P5_ASSETS_KEY missing/i)
    const indexPath = path.join(root, 'public/persona/index.json')
    expect(existsSync(indexPath)).toBe(true)
    const index = JSON.parse(readFileSync(indexPath, 'utf8'))
    expect(index.ready).toBe(false)
    expect(index.reason).toBe('missing-key')
  })
})
