import { readFile } from 'node:fs/promises'
import type { Plugin } from 'vite'

const packageRoot = new URL('../packages/playground/', import.meta.url)
const docs = ['llms.txt', 'README.md', 'docs/api.md', 'docs/recipes.md'] as const

/** Serve the same guides from Pages and the npm tarball, without duplicating content. */
export function packageDocs(): Plugin {
  return {
    name: 'playground-package-docs',
    apply: 'build',
    async generateBundle() {
      for (const path of docs) {
        const source = await readFile(new URL(path, packageRoot), 'utf8')
        this.emitFile({ type: 'asset', fileName: `docs/package/${path}`, source })
        if (path === 'llms.txt') {
          const index = docs.reduce(
            (content, target) => content.replaceAll(`](${target})`, `](docs/package/${target})`),
            source,
          )
          this.emitFile({ type: 'asset', fileName: 'llms.txt', source: index })
        }
      }
    },
  }
}
