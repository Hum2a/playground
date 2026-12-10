import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const repo = resolve(import.meta.dirname, '../..')

/** Local preview of the kit from source. The packed tarball is what consumers install. */
export default defineConfig({
  root: import.meta.dirname,
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: '@hum2a/playground/styles.css',
        replacement: resolve(repo, 'src/package/styles.css'),
      },
      { find: /^@hum2a\/playground$/, replacement: resolve(repo, 'src/package/index.ts') },
    ],
  },
  server: { host: '127.0.0.1', port: 5174 },
})
