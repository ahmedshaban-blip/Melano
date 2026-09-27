import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

// Split the two biggest runtime vendors out of the entry chunk so the browser
// can download and parse them in parallel with the app shell, instead of
// blocking the storefront hero on one welded-together 347kB entry.
//
// Deliberately narrow: anything not matched here returns undefined so rolldown
// keeps applying its own splitting exactly as before. An earlier revision also
// claimed all of @supabase/ plus a catch-all "vendor" chunk, which *inflated*
// the eager supabase payload (23.8kB -> 51.5kB gzip) and pulled the 493kB xlsx
// library into a shared chunk. xlsx is already lazily imported where it is used.
function vendorChunk(id) {
  const path = id.replace(/\\/g, '/')
  if (!path.includes('/node_modules/')) return undefined
  if (/framer-motion|motion-dom|motion-utils/.test(path)) return 'framer-motion'
  if (/\/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(path)) {
    return 'react-vendor'
  }
  return undefined
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: vendorChunk,
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    env: {
      VITE_SUPABASE_URL: 'https://mock-project.supabase.co',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'mock-publishable-key-12345',
    },
    exclude: ['node_modules', 'e2e/**'],
  },
})
