#!/usr/bin/env node
/**
 * Pull licensed Persona 5 assets from the private Worker API at build time.
 *
 * Auth: Authorization: Bearer $P5_ASSETS_KEY
 * - Missing key → skip downloads, emit placeholder index (exit 0).
 * - Never logs the key.
 *
 * Zero npm dependencies for core I/O (node:fs / path / crypto / https).
 * Optional: dynamic-import `sharp` when installed for resize + webp.
 */

import { createHash } from 'node:crypto'
import { createWriteStream } from 'node:fs'
import {
  access,
  mkdir,
  readFile,
  rename,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { pipeline } from 'node:stream/promises'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const API_BASE = (
  process.env.P5_ASSETS_API || 'https://persona5-assets-api.humzab.workers.dev'
).replace(/\/$/, '')
const MAX_BYTES = 25 * 1024 * 1024
const CONCURRENCY = Number(process.env.P5_PULL_CONCURRENCY || 6)
const MAX_EDGE = Number(process.env.P5_IMAGE_MAX_EDGE || 1400)
const WEBP_QUALITY = Number(process.env.P5_WEBP_QUALITY || 78)

const CATALOGUE_PATH = path.join(ROOT, 'src/persona/data/catalogue.json')
const OUT_DIR = path.join(ROOT, 'public/persona')
const FILES_DIR = path.join(OUT_DIR, 'files')
const INDEX_PATH = path.join(OUT_DIR, 'index.json')
const GENERATED_PATHS = path.join(ROOT, 'src/persona/data/generated-paths.json')

const key = process.env.P5_ASSETS_KEY?.trim() || ''

function log(msg) {
  console.log(`[persona-assets] ${msg}`)
}

async function exists(p) {
  try {
    await access(p)
    return true
  } catch {
    return false
  }
}

async function sha256File(filePath) {
  const buf = await readFile(filePath)
  return createHash('sha256').update(buf).digest('hex')
}

async function fetchJson(url, headers = {}) {
  const res = await fetch(url, { headers })
  if (!res.ok) {
    throw new Error(`GET ${url} → ${res.status} ${res.statusText}`)
  }
  return res.json()
}

async function downloadTo(url, dest, headers = {}) {
  const res = await fetch(url, { headers })
  if (!res.ok) {
    throw new Error(`GET ${url} → ${res.status} ${res.statusText}`)
  }
  await mkdir(path.dirname(dest), { recursive: true })
  const tmp = `${dest}.partial`
  await pipeline(res.body, createWriteStream(tmp))
  await rename(tmp, dest)
}

async function mapPool(items, limit, worker) {
  const results = new Array(items.length)
  let next = 0
  async function run() {
    while (next < items.length) {
      const i = next++
      results[i] = await worker(items[i], i)
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => run()),
  )
  return results
}

async function loadSharp() {
  try {
    const mod = await import('sharp')
    return mod.default
  } catch {
    return null
  }
}

function localName(asset) {
  return `${asset.id}.webp`
}

async function readJsonIfPresent(filePath) {
  try {
    return JSON.parse(await readFile(filePath, 'utf8'))
  } catch {
    return null
  }
}

/** True when a prior pull already produced usable files for every mapped path. */
async function hasUsablePull() {
  const generated = await readJsonIfPresent(GENERATED_PATHS)
  if (!generated?.ready || !generated.paths || Object.keys(generated.paths).length === 0) {
    return false
  }
  const existing = await Promise.all(
    Object.values(generated.paths).map(async (rel) => {
      const abs = path.join(ROOT, 'public', String(rel).replace(/^\//, ''))
      return exists(abs)
    }),
  )
  return existing.every(Boolean)
}

async function writePlaceholderIndex(catalogue, reason) {
  const index = {
    ready: false,
    reason,
    generatedAt: new Date().toISOString(),
    selectionCount: catalogue.assets?.length ?? 0,
    assets: (catalogue.assets || []).map((a) => ({
      id: a.id,
      localPath: null,
      width: a.width,
      height: a.height,
    })),
  }
  await mkdir(OUT_DIR, { recursive: true })
  await writeFile(INDEX_PATH, JSON.stringify(index, null, 2))
  await writeFile(
    GENERATED_PATHS,
    JSON.stringify({ ready: false, reason, paths: {} }, null, 2),
  )
  log(`placeholder index written (${reason})`)
}

async function main() {
  const catalogue = JSON.parse(await readFile(CATALOGUE_PATH, 'utf8'))
  const selected = (catalogue.assets || []).filter(
    (a) => a.type === 'art' && a.bytes <= MAX_BYTES,
  )

  if (!key) {
    // Critical: `npm run build` runs this via `prebuild`. Deploy already pulled
    // with the secret in a prior step — never wipe that ready index when the
    // Build step lacks P5_ASSETS_KEY in its env.
    if (await hasUsablePull()) {
      log(
        'P5_ASSETS_KEY missing — keeping existing ready pull (do not clobber)',
      )
      return
    }
    log('P5_ASSETS_KEY missing — skipping downloads (placeholder mode)')
    await writePlaceholderIndex(catalogue, 'missing-key')
    return
  }

  log(`pulling ${selected.length} selected art assets from ${API_BASE}`)
  const headers = { Authorization: `Bearer ${key}` }

  // Verify API reachable; refresh selection against live manifest when possible.
  let liveById = new Map()
  try {
    const manifest = await fetchJson(`${API_BASE}/v1/manifest`, headers)
    liveById = new Map((manifest.assets || []).map((a) => [a.id, a]))
    log(`live manifest: ${manifest.count ?? liveById.size} assets`)
  } catch (err) {
    log(`manifest fetch failed: ${err.message}`)
    if (await hasUsablePull()) {
      log('manifest error — keeping existing ready pull (do not clobber)')
      process.exitCode = 0
      return
    }
    await writePlaceholderIndex(catalogue, 'manifest-error')
    process.exitCode = 0
    return
  }

  await mkdir(FILES_DIR, { recursive: true })
  const sharp = await loadSharp()
  if (sharp) log(`sharp available — max edge ${MAX_EDGE}px @ q${WEBP_QUALITY}`)
  else log('sharp not available — copying originals (consider installing sharp)')

  let downloaded = 0
  let skipped = 0
  let failed = 0
  const paths = {}

  await mapPool(selected, CONCURRENCY, async (asset) => {
    const live = liveById.get(asset.id) || asset
    if (live.bytes > MAX_BYTES) {
      skipped++
      return
    }

    const outFile = path.join(FILES_DIR, localName(asset))
    const rawTmp = path.join(FILES_DIR, `${asset.id}.source`)

    try {
      if (await exists(outFile)) {
        // Already optimised locally — keep.
        paths[asset.id] = `/persona/files/${localName(asset)}`
        skipped++
        return
      }

      // Cache raw by sha when present
      let needDownload = true
      if (await exists(rawTmp)) {
        const hash = await sha256File(rawTmp)
        if (hash === live.sha256) needDownload = false
      }

      if (needDownload) {
        const encoded = encodeURIComponent(live.path)
        await downloadTo(`${API_BASE}/v1/file/${encoded}`, rawTmp, headers)
        const hash = await sha256File(rawTmp)
        if (hash !== live.sha256) {
          throw new Error(`sha256 mismatch for ${asset.id}`)
        }
        downloaded++
      } else {
        skipped++
      }

      if (sharp) {
        await sharp(rawTmp)
          .rotate()
          .resize({
            width: MAX_EDGE,
            height: MAX_EDGE,
            fit: 'inside',
            withoutEnlargement: true,
          })
          .webp({ quality: WEBP_QUALITY, effort: 4 })
          .toFile(outFile)
        await rm(rawTmp, { force: true })
      } else {
        // Fallback: keep source extension under webp name only if already small png/jpg
        const ext = path.extname(live.filename).toLowerCase()
        const fallback = path.join(
          FILES_DIR,
          `${asset.id}${ext || '.bin'}`,
        )
        await rename(rawTmp, fallback)
        paths[asset.id] = `/persona/files/${path.basename(fallback)}`
        return
      }

      paths[asset.id] = `/persona/files/${localName(asset)}`
    } catch (err) {
      failed++
      log(`fail ${asset.id}: ${err.message}`)
      await rm(rawTmp, { force: true }).catch(() => {})
    }
  })

  const index = {
    ready: Object.keys(paths).length > 0,
    reason: Object.keys(paths).length > 0 ? 'ok' : 'no-files',
    generatedAt: new Date().toISOString(),
    selectionCount: selected.length,
    downloaded,
    skipped,
    failed,
    assets: selected.map((a) => ({
      id: a.id,
      localPath: paths[a.id] || null,
      width: a.width,
      height: a.height,
    })),
  }

  await writeFile(INDEX_PATH, JSON.stringify(index, null, 2))
  await writeFile(
    GENERATED_PATHS,
    JSON.stringify(
      {
        ready: index.ready,
        reason: index.reason,
        paths,
        generatedAt: index.generatedAt,
      },
      null,
      2,
    ),
  )

  let totalBytes = 0
  for (const p of Object.values(paths)) {
    const abs = path.join(ROOT, 'public', p.replace(/^\//, ''))
    try {
      totalBytes += (await stat(abs)).size
    } catch {
      /* ignore */
    }
  }

  log(
    `done ready=${index.ready} files=${Object.keys(paths).length} downloaded=${downloaded} skipped=${skipped} failed=${failed} disk=${(totalBytes / 1e6).toFixed(1)}MB`,
  )
}

main().catch((err) => {
  console.error('[persona-assets] fatal:', err.message)
  process.exitCode = 1
})
