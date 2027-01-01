import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import offlineCache from './scripts/offline-cache.js'

export default defineConfig({
  plugins: [react(), offlineCache()],
  base: '/BadmintonScore/',
  test: {
    environment: 'node',
    setupFiles: './src/test/setup.js'
  }
})
