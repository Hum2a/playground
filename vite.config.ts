/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { packageDocs } from './scripts/package-docs.ts'

export default defineConfig({
  plugins: [react(), packageDocs(), {
      name: 'preload-critical-fonts',
      transformIndexHtml: {
        order: 'post' as const,
        handler(_html: string, ctx: { bundle?: Record<string, unknown> }) {
          const files = Object.keys(ctx.bundle ?? {}).filter((f) => /-(latin)-(wdth|wght)-normal-[^/]*\.woff2$/.test(f))
          return files.map((f) => ({ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: '', href: `/${f}` }, injectTo: 'head' as const }))
        },
      },
    }],
  build: {
    modulePreload: {
      // Do not preload catalogue/specimen chunks from the entry — Shell (LCP
      // wordmark) should win the network/CPU race; route chunks fetch on demand.
      resolveDependencies(filename, deps) {
        if (filename.includes('index')) {
          return deps.filter(
            (d) =>
              !/Catalogue|harness|Playground|SpecimenDetail|PackageDocs|About|Persona|payload-/i.test(
                d,
              ),
          )
        }
        return deps
      },
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('react-router')) return 'react-router'
          if (
            id.includes(`${'node_modules'}/react/`) ||
            id.includes(`${'node_modules'}/react-dom/`) ||
            id.includes(`${'node_modules'}/scheduler/`)
          ) {
            return 'react-vendor'
          }
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'scripts/**/*.test.mjs'],
    passWithNoTests: true,
  },
})
