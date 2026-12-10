import { readFileSync, writeFileSync, globSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, normalizePath } from 'vite'
import { specimenOrder } from './src/specimens/registry/order.ts'

const entryPaths = new Map<string, string>()
const registeredIds = new Set(specimenOrder)
for (const path of globSync('src/specimens/library/*/*/entry.ts')) {
  const slug = basename(dirname(path))
  if (!registeredIds.has(slug)) continue
  if (entryPaths.has(slug)) throw new Error(`Ambiguous npm specimen entry: ${slug}`)
  entryPaths.set(slug, normalizePath(resolve(path)))
}

const prefix = 'playground-specimen:'
const entries: Record<string, string> = {
  index: resolve('src/package/index.ts'),
  specimens: resolve('src/package/specimens.ts'),
  catalog: resolve('src/package/catalog.ts'),
}
for (const slug of specimenOrder) {
  if (!entryPaths.has(slug)) throw new Error(`No npm specimen entry for ${slug}`)
  entries[`specimens/${slug}`] = prefix + slug
}

// Separate from the Cloudflare Pages build. No HTML app or public media goes into npm.
export default defineConfig({
  publicDir: false,
  plugins: [
    react({ jsxRuntime: 'automatic' }),
    {
      name: 'playground-package-styles',
      generateBundle() {
        const source = readFileSync(resolve('src/package/styles.css'), 'utf8')
        // Package-root file so CSS @import resolvers that look up the path
        // (Tailwind v4) find it, not only Node's exports map.
        writeFileSync(resolve('packages/playground/styles.css'), source)
        this.emitFile({ type: 'asset', fileName: 'styles.css', source })
      },
    },
    {
    name: 'playground-specimen-entries',
    resolveId(id) {
      if (id.startsWith(prefix)) return '\0' + id
    },
    load(id) {
      if (!id.startsWith('\0' + prefix)) return
      const path = entryPaths.get(id.slice(prefix.length + 1))
      if (!path) throw new Error(`Unknown npm specimen module: ${id}`)
      // Each registered entry.ts exports a single specimen. Use the same module
      // as the catalogue so metadata and dynamic payloads aren't duplicated.
      return `import * as entry from ${JSON.stringify(path)}; export default Object.values(entry)[0];`
    },
  }],
  build: {
    outDir: 'packages/playground/dist',
    lib: {
      entry: 'src/package/index.ts',
      formats: ['es'],
      fileName: (_, name) => `${name}.js`,
    },
    minify: true,
    reportCompressedSize: false,
    rolldownOptions: {
      input: entries,
      external: [/^react($|\/)/, /^react-dom($|\/)/, /^node:/],
      output: { chunkFileNames: 'chunks/[name]-[hash].js' },
    },
  },
})
