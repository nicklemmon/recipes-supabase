import { readFileSync } from 'node:fs'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import tailwindcss from '@tailwindcss/vite'
import { compression } from 'vite-plugin-compression2'
import { parseEnv } from './src/constants/env-schema'

/**
 * Serves the Mock Service Worker script in mock mode (`npm run start:mock`). It lives in
 * mock-public/ rather than public/, so production builds never include it.
 */
function serveMockServiceWorker(): Plugin {
  return {
    name: 'serve-mock-service-worker',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/mockServiceWorker.js', (_req, res) => {
        res.setHeader('Content-Type', 'text/javascript')
        res.end(readFileSync(new URL('./mock-public/mockServiceWorker.js', import.meta.url)))
      })
    },
  }
}

export default defineConfig(({ command, mode }) => {
  // Fail the build, not the browser, when a deploy is missing a variable or has a bad one
  if (command === 'build') parseEnv(loadEnv(mode, process.cwd(), ''))

  return {
    plugins: [
      tanstackRouter({
        generatedRouteTree: './src/route-tree.gen.ts',
      }),
      tailwindcss(),
      react(),
      ...(mode === 'mock' ? [serveMockServiceWorker()] : []),
      ...(mode === 'production' ? [compression({ algorithms: ['gzip', 'brotliCompress'] })] : []),
    ],
  }
})
