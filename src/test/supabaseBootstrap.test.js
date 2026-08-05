import { describe, expect, it } from 'vitest'
import { supabase } from '../lib/supabaseClient.js'
import { productRows } from '../services/productService.js'
import { customerRows } from '../services/customerService.js'

describe('Vitest Supabase Bootstrap', () => {
  it('defines VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in the test environment', () => {
    expect(import.meta.env.VITE_SUPABASE_URL).toBeDefined()
    expect(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY).toBeDefined()
    expect(import.meta.env.VITE_SUPABASE_URL).not.toBe('')
    expect(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY).not.toBe('')
  })

  it('allows importing supabase client without throwing missing env errors', () => {
    expect(supabase).toBeDefined()
  })

  it('allows importing Supabase-backed services successfully', () => {
    expect(typeof productRows).toBe('function')
    expect(typeof customerRows).toBe('function')
  })
})
