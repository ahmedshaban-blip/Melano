import { describe, expect, it } from 'vitest'
import {
  DEFAULT_IMAGE_QUALITY,
  DEFAULT_IMAGE_WIDTH,
  optimizeImageUrl,
} from './imageOptimizer.js'

describe('optimizeImageUrl', () => {
  it('encodes the complete source and applies wsrv transformations', () => {
    const source = 'https://cdn.example.com/عناية/rose cream.jpg?v=2&w=999#hero'
    const result = optimizeImageUrl(source, { width: 600, quality: 72 })
    const parsed = new URL(result)

    expect(parsed.origin).toBe('https://wsrv.nl')
    expect(parsed.searchParams.get('url')).toBe(source)
    expect(parsed.searchParams.get('w')).toBe('600')
    expect(parsed.searchParams.get('output')).toBe('webp')
    expect(parsed.searchParams.get('q')).toBe('72')
    expect(parsed.searchParams.get('af')).toBe('true')
    // No `default=` fallback: when wsrv cannot transform a source it would proxy
    // the full-size original through a cold proxy (measured 251KB, ~1.4s) instead
    // of failing fast, which is worse than the fast-fail + direct fetch.
    expect(parsed.searchParams.get('default')).toBeNull()
  })

  it('unwraps a Photon (i0.wp.com) source to its real origin before proxying', () => {
    // wsrv refuses i0.wp.com/i1..3.wp.com outright (live HTTP 400), so those
    // images could only ever come back as their full-size original (measured
    // 99KB) while the real origin compresses to ~17KB. Unwrapping the host is
    // what turns that into a normal optimized request.
    const source = 'https://i0.wp.com/assaliyacenter.com/wp-content/uploads/2024/12/22539_1.jpg?fit=1024%2C1024&ssl=1'
    const parsed = new URL(optimizeImageUrl(source, { width: 400 }))
    expect(parsed.searchParams.get('url')).toBe('https://assaliyacenter.com/wp-content/uploads/2024/12/22539_1.jpg')
  })

  it('does not unwrap a Photon host whose first segment is not a real hostname', () => {
    const source = 'https://i0.wp.com/notahost/whatever.jpg'
    const parsed = new URL(optimizeImageUrl(source, { width: 400 }))
    expect(parsed.searchParams.get('url')).toBe(source)
  })

  it('uses bounded defaults for invalid options', () => {
    const parsed = new URL(optimizeImageUrl('https://example.com/image.jpg', {
      width: -2,
      quality: Number.NaN,
    }))

    expect(parsed.searchParams.get('w')).toBe(String(DEFAULT_IMAGE_WIDTH))
    expect(parsed.searchParams.get('q')).toBe(String(DEFAULT_IMAGE_QUALITY))
  })

  it.each([
    '/assets/product.jpg',
    '/images/product.jpg',
    './product.jpg',
    'data:image/png;base64,abc',
    'blob:https://example.com/id',
    'https://example.com/icon.svg?v=2',
  ])('bypasses %s', (source) => {
    expect(optimizeImageUrl(source)).toBe(source)
  })

  it('does not double-proxy an existing wsrv URL', () => {
    const optimized = optimizeImageUrl('https://example.com/image.jpg')
    expect(optimizeImageUrl(optimized)).toBe(optimized)
  })

  it('handles nullish and malformed inputs without throwing', () => {
    expect(optimizeImageUrl(null)).toBeUndefined()
    expect(optimizeImageUrl(undefined)).toBeUndefined()
    expect(optimizeImageUrl('   ')).toBeUndefined()
    expect(optimizeImageUrl('not a url')).toBe('not a url')
    expect(optimizeImageUrl('javascript:alert(1)')).toBe('javascript:alert(1)')
  })
})
