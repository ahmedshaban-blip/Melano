// Centralized Vitest setup file
// Defines VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY before modules import in tests.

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
