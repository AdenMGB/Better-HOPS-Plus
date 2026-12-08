import path from 'node:path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'happy-dom',
    include: ['packages/**/*.test.ts', 'apps/web/src/**/*.test.ts'],
  },
  resolve: {
    alias: {
      '@bh/shared': path.resolve(__dirname, 'packages/shared/src'),
    },
  },
})