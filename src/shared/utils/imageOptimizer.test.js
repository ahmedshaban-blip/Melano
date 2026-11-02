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
