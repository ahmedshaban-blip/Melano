// Centralized Vitest setup file
// Defines VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY before modules import in tests.

/* Node 26 exposes a `localStorage` accessor on `globalThis` that throws/returns
 * undefined unless the process was started with `--localstorage-file`. In the
 * jsdom environment that accessor shadows the working `window.localStorage`
 * jsdom installs, so every test that touches storage died with
 * `Cannot read properties of undefined (reading 'clear')` — 41 tests across
 * PWAInstallBanner, HomePage.motion and friends. Pin a spec-shaped in-memory
 * Storage onto the global so jsdom's own implementation is used when present
 * and a faithful stand-in is used when Node's stub is in the way. */
function defineStorage(name) {
  const existing = globalThis[name]
  if (existing && typeof existing.getItem === 'function') return
  const store = new Map()
  const storage = {
    get length() { return store.size },
    key: (i) => [...store.keys()][i] ?? null,
    getItem: (k) => (store.has(String(k)) ? store.get(String(k)) : null),
    setItem: (k, v) => { store.set(String(k), String(v)) },
    removeItem: (k) => { store.delete(String(k)) },
    clear: () => { store.clear() },
  }
  Object.defineProperty(globalThis, name, {
    configurable: true,
    writable: true,
    value: storage,
  })
}

defineStorage('localStorage')
defineStorage('sessionStorage')

if (!process.env.VITE_SUPABASE_URL) {
  process.env.VITE_SUPABASE_URL = 'https://mock-project.supabase.co'
}
if (!process.env.VITE_SUPABASE_PUBLISHABLE_KEY) {
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'mock-publishable-key-12345'
}

if (typeof import.meta !== 'undefined' && import.meta.env) {
  import.meta.env.VITE_SUPABASE_URL = process.env.VITE_SUPABASE_URL
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
}
