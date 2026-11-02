import { describe, expect, it } from 'vitest'
import { DEFAULT_IMAGE_WIDTHS, buildImageSrcSet } from './imageSrcSet.js'
import { optimizeImageUrl } from '../utils/imageOptimizer.js'

const REMOTE_IMAGE = 'https://images.example.com/products/rose cream.jpg?v=2&crop=center'

describe('buildImageSrcSet', () => {
  it('exposes the documented default widths', () => {
    expect(DEFAULT_IMAGE_WIDTHS).toEqual([400, 800, 1200])
  })

  it('builds wsrv candidates for any remote raster host', () => {
    expect(buildImageSrcSet(REMOTE_IMAGE)).toBe(
      [400, 800, 1200]
        .map((width) => `${optimizeImageUrl(REMOTE_IMAGE, { width })} ${width}w`)
        .join(', '),
    )
  })

  it('bypasses local, inline, blob, SVG and already-proxied sources', () => {
    expect(buildImageSrcSet('/images/hero.avif')).toBeUndefined()
    expect(buildImageSrcSet('data:image/png;base64,iVBORw0KGgo=')).toBeUndefined()
    expect(buildImageSrcSet('blob:https://example.com/abc')).toBeUndefined()
    expect(buildImageSrcSet('https://example.com/icon.svg?v=1')).toBeUndefined()
    expect(buildImageSrcSet(optimizeImageUrl(REMOTE_IMAGE))).toBeUndefined()
  })

  it('returns undefined for missing or malformed input', () => {
    expect(buildImageSrcSet('')).toBeUndefined()
    expect(buildImageSrcSet(null)).toBeUndefined()
    expect(buildImageSrcSet(42)).toBeUndefined()
    expect(buildImageSrcSet('not a url')).toBeUndefined()
  })

  it('honours custom widths and drops invalid or duplicate entries', () => {
    expect(buildImageSrcSet(REMOTE_IMAGE, [96, 192, 192, 0, 1.5])).toBe(
      [96, 192]
        .map((width) => `${optimizeImageUrl(REMOTE_IMAGE, { width })} ${width}w`)
        .join(', '),
    )
    expect(buildImageSrcSet(REMOTE_IMAGE, [])).toBeUndefined()
  })
})
