// Declaration-only tsc follows the whole registry, but consumers only need public
// type modules. Add .js suffixes for NodeNext consumers and drop private declarations.
import { readdir, readFile, rm, writeFile } from 'node:fs/promises'

const root = new URL('../packages/playground/dist/types/', import.meta.url)
for (const path of ['specimens/library/', 'specimens/registry/shards/']) {
  await rm(new URL(path, root), { recursive: true, force: true })
}
for (const file of await readdir(root, { recursive: true })) {
  if (!file.endsWith('.d.ts')) continue
  const url = new URL(file.replaceAll('\\', '/'), root)
  const source = await readFile(url, 'utf8')
  await writeFile(
    url,
    source.replace(/(from\s+["'])(\.{1,2}\/[^"']+)(["'])/g, (_, prefix, path, suffix) =>
      `${prefix}${path.endsWith('.js') ? path : `${path}.js`}${suffix}`,
    ),
  )
}
