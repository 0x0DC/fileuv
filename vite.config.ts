import {defineConfig} from 'vitest/config'

export default defineConfig({
  base: './',
  build: {
    target: 'es2022',
    modulePreload: false,
    cssCodeSplit: false
  },
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1', port: 4713, strictPort: true },
  test: { include: ['tests/**/*.test.ts'] }
})
