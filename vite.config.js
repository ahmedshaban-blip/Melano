import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { reactClickToComponent } from 'vite-plugin-react-click-to-component'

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

// Emits a modulepreload hint for the home page chunk into index.html, so it
// starts downloading with the entry instead of after it. Measured before: the
// route chunk was requested ~3.3s into the load because nothing could start it
// until the entry finished parsing; the home page is the landing page, so its
// chunk is worth one hint. Only the file name is inlined (Vite keeps it stable
// via its content hash), so a renamed chunk degrades to a wasted prefetch.
function homeChunkPreload() {
  return {
    name: 'home-chunk-preload',
    transformIndexHtml(html, { bundle }) {
      if (!bundle) return html
      const homeFile = Object.keys(bundle).find(
        (name) => /HomePage-[\w-]+\.js$/.test(name),
      )
      if (!homeFile) return html
      const tag = `<link rel="modulepreload" href="/${homeFile}">`
      // In the build the entry script tag is hashed (`/assets/index-*.js`), so
      // anchor on the module script tag itself, wherever it is. (In dev there
      // is no bundle, and we already returned above.)
      return html.replace('<script type="module"', `${tag}\n  <script type="module"`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    reactClickToComponent(),
    babel({ presets: [reactCompilerPreset()] }),
    homeChunkPreload(),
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
    exclude: ['node_modules', 'e2e/**', '.kilo/**', '.agents/**', 'perf-lab/**', 'testsprite_tests/**'],
  },
})
