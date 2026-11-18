import { describe, expect, it } from 'vitest'
import {
  DEFAULT_IMAGE_QUALITY,
  DEFAULT_IMAGE_WIDTH,
  optimizeImageUrl,
} from './imageOptimizer.js'

// The proxy is off by default (`VITE_IMAGE_PROXY=off`), so the interesting
// proxy behavior is exercised explicitly with `{ proxy: true }`.
const PROXY = { proxy: true }

describe('optimizeImageUrl — direct (default, proxy off)', () => {
  it('returns a remote source unchanged', () => {
    const source = 'https://cdn.example.com/rose cream.jpg?v=2#hero'
    expect(optimizeImageUrl(source, { width: 600 })).toBe(source)
  })

  it('unwraps a Photon (i0.wp.com) source to its real origin, preserving the query', () => {
    const source = 'https://i0.wp.com/assaliyacenter.com/wp-content/uploads/2024/12/22539_1.jpg?fit=1024%2C1024&ssl=1'
    expect(optimizeImageUrl(source, { width: 400 }))
      .toBe('https://assaliyacenter.com/wp-content/uploads/2024/12/22539_1.jpg?fit=1024%2C1024&ssl=1')
  })

  it('does not unwrap a Photon host whose first segment is not a real hostname', () => {
    const source = 'https://i0.wp.com/notahost/whatever.jpg'
    expect(optimizeImageUrl(source, { width: 400 })).toBe(source)
  })
})

describe('optimizeImageUrl — wsrv proxy (opt-in)', () => {
  it('encodes the complete source and applies wsrv transformations', () => {
    const source = 'https://cdn.example.com/عناية/rose cream.jpg?v=2&w=999#hero'
    const parsed = new URL(optimizeImageUrl(source, { width: 600, quality: 72, ...PROXY }))

    expect(parsed.origin).toBe('https://wsrv.nl')
    expect(parsed.searchParams.get('url')).toBe(source)
    expect(parsed.searchParams.get('w')).toBe('600')
    expect(parsed.searchParams.get('output')).toBe('webp')
    expect(parsed.searchParams.get('q')).toBe('72')
    expect(parsed.searchParams.get('af')).toBe('true')
    // No `default=` fallback: when wsrv cannot transform a source it would proxy
    // the full-size original through a cold proxy instead of failing fast, which
    // is worse than the fast-fail + direct fetch.
    expect(parsed.searchParams.get('default')).toBeNull()
  })

  it('unwraps a Photon source before proxying', () => {
    const source = 'https://i0.wp.com/assaliyacenter.com/wp-content/uploads/2024/12/22539_1.jpg?fit=1024%2C1024&ssl=1'
    const parsed = new URL(optimizeImageUrl(source, { width: 400, ...PROXY }))
    expect(parsed.searchParams.get('url'))
      .toBe('https://assaliyacenter.com/wp-content/uploads/2024/12/22539_1.jpg?fit=1024%2C1024&ssl=1')
  })

  it('uses bounded defaults for invalid options', () => {
    const parsed = new URL(optimizeImageUrl('https://example.com/image.jpg', {
      width: -2,
      quality: Number.NaN,
      ...PROXY,
    }))

    expect(parsed.searchParams.get('w')).toBe(String(DEFAULT_IMAGE_WIDTH))
    expect(parsed.searchParams.get('q')).toBe(String(DEFAULT_IMAGE_QUALITY))
  })
})

describe('optimizeImageUrl — always-bypassed sources', () => {
  it.each([
    '/assets/product.jpg',
    '/images/product.jpg',
    './product.jpg',
    'data:image/png;base64,abc',
    'blob:https://example.com/id',
    'https://example.com/icon.svg?v=2',
  ])('bypasses %s even with the proxy on', (source) => {
    expect(optimizeImageUrl(source, PROXY)).toBe(source)
  })

  it('does not double-proxy an existing wsrv URL', () => {
    const optimized = optimizeImageUrl('https://example.com/image.jpg', PROXY)
    expect(optimizeImageUrl(optimized, PROXY)).toBe(optimized)
  })

  it('handles nullish and malformed inputs without throwing', () => {
    expect(optimizeImageUrl(null)).toBeUndefined()
    expect(optimizeImageUrl(undefined)).toBeUndefined()
    expect(optimizeImageUrl('   ')).toBeUndefined()
    expect(optimizeImageUrl('not a url')).toBe('not a url')
    expect(optimizeImageUrl('javascript:alert(1)')).toBe('javascript:alert(1)')
  })
})
