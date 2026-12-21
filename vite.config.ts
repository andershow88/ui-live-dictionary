/// <reference types="vitest/config" />
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { assistant } from './server/assistant/plugin.ts'

export default defineConfig({
  // assistant(): the local /api/assistant endpoints (dev and preview servers only), see server/assistant.
  plugins: [react(), tailwindcss(), assistant()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: {
    port: 5317,
    strictPort: false,
  },
  preview: {
    port: 5318,
  },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 700,
    rolldownOptions: {
      output: {
        // React and the router change far less often than the application: a separate chunk stays
        // cached across deployments. Everything else is split by Rolldown's default heuristics.
        codeSplitting: {
          groups: [{ name: 'react', test: /node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/ }],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: false,
    setupFiles: ['./src/tests/setup.ts'],
    // Server tests run in Node (each names its environment in its first line).
    include: ['src/**/*.test.{ts,tsx}', 'server/**/*.test.ts', 'desktop/**/*.test.ts'],
    // One process per test file. The tests of the server part give their process a home folder of its own to check
    // how paths are shown (~/…); a worker thread cannot change the home folder of its process. Where a test reads
    // or writes, the folder is passed to the code (the context's configDirectory), so no pool reaches a real one.
    pool: 'forks',
    css: false,
  },
})
