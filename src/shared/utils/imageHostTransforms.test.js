// Verified-width contract for origin-native image resizing. Each case mirrors a
// live probe result (.perf/probe-hosts.cjs / probe-more.cjs): stuhm only serves
// 150/300/400/600 WebP suffixes (800 is a 404 HTML page), noon only honors
// 200/400 (other widths answer with full-size bytes), and Shopify's CDN resizes
// any width. Unknown hosts must come back untouched so the browser loads the
// original rather than a guessed URL.
import { describe, expect, it } from 'vitest'
import { hostTransformedImageUrl } from './imageHostTransforms.js'

const STUHM = 'https://stuhm.com/wp-content/uploads/2025/11/ghusul.webp'
const ALBA = 'https://www.alba-egypt.com/cdn/shop/files/night-cream.jpg?v=1'
const NOON = 'https://f.nooncdn.com/p/pnsku/N525.jpg'

describe('hostTransformedImageUrl', () => {
  it('rewrites stuhm WebP sources only for verified suffix widths', () => {
    expect(hostTransformedImageUrl(STUHM, 600)).toBe(STUHM.replace('.webp', '-600x600.webp'))
    expect(hostTransformedImageUrl(STUHM, 800)).toBe(STUHM)
    expect(hostTransformedImageUrl(STUHM, 200)).toBe(STUHM)
  })

  it('leaves non-WebP stuhm sources untouched', () => {
    expect(hostTransformedImageUrl(STUHM.replace('.webp', '.jpg'), 400)).toBe(
      STUHM.replace('.webp', '.jpg'),
    )
  })

  it('adds Shopify width params for any requested width', () => {
    expect(hostTransformedImageUrl(ALBA, 400)).toBe(ALBA.replace('?v=1', '?v=1&width=400'))
    expect(hostTransformedImageUrl(ALBA, 800)).toBe(ALBA.replace('?v=1', '?v=1&width=800'))
  })

  it('rewrites noon sources only for widths that actually resize', () => {
    expect(hostTransformedImageUrl(NOON, 400)).toBe(NOON + '?format=webp&width=400')
    expect(hostTransformedImageUrl(NOON, 600)).toBe(NOON)
  })

  it('returns unknown hosts and invalid inputs unchanged', () => {
    expect(hostTransformedImageUrl('https://example.com/a.jpg', 400)).toBe(
      'https://example.com/a.jpg',
    )
    expect(hostTransformedImageUrl('not a url', 400)).toBe('not a url')
    expect(hostTransformedImageUrl(STUHM, 0)).toBe(STUHM)
    expect(hostTransformedImageUrl(undefined, 400)).toBeUndefined()
  })
})
