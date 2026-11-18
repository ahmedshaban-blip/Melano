import { describe, expect, it } from 'vitest'
import { DEFAULT_IMAGE_WIDTHS, buildImageSrcSet } from './imageSrcSet.js'
import { optimizeImageUrl } from '../utils/imageOptimizer.js'

const REMOTE_IMAGE = 'https://images.example.com/products/rose cream.jpg?v=2&crop=center'
const PROXY = { proxy: true }

describe('buildImageSrcSet', () => {
  it('exposes the documented default widths', () => {
    expect(DEFAULT_IMAGE_WIDTHS).toEqual([400, 800, 1200])
  })

  it('builds proxy candidates for any remote raster host when the proxy is on', () => {
    expect(buildImageSrcSet(REMOTE_IMAGE, DEFAULT_IMAGE_WIDTHS, undefined, true)).toBe(
      DEFAULT_IMAGE_WIDTHS
        .map((width) => `${optimizeImageUrl(REMOTE_IMAGE, { width, ...PROXY })} ${width}w`)
        .join(', '),
    )
  })

  it('returns undefined when the proxy is off (no resizable variants)', () => {
    expect(buildImageSrcSet(REMOTE_IMAGE)).toBeUndefined()
  })

  it('bypasses local, inline, blob, SVG and already-proxied sources', () => {
    expect(buildImageSrcSet('/images/hero.avif', DEFAULT_IMAGE_WIDTHS, undefined, true)).toBeUndefined()
    expect(buildImageSrcSet('data:image/png;base64,iVBORw0KGgo=', DEFAULT_IMAGE_WIDTHS, undefined, true)).toBeUndefined()
    expect(buildImageSrcSet('blob:https://example.com/abc', DEFAULT_IMAGE_WIDTHS, undefined, true)).toBeUndefined()
    expect(buildImageSrcSet('https://example.com/icon.svg?v=1', DEFAULT_IMAGE_WIDTHS, undefined, true)).toBeUndefined()
    expect(buildImageSrcSet(optimizeImageUrl(REMOTE_IMAGE, PROXY), DEFAULT_IMAGE_WIDTHS, undefined, true)).toBeUndefined()
  })

  it('returns undefined for missing or malformed input', () => {
    expect(buildImageSrcSet('', DEFAULT_IMAGE_WIDTHS, undefined, true)).toBeUndefined()
    expect(buildImageSrcSet(null, DEFAULT_IMAGE_WIDTHS, undefined, true)).toBeUndefined()
    expect(buildImageSrcSet(42, DEFAULT_IMAGE_WIDTHS, undefined, true)).toBeUndefined()
    expect(buildImageSrcSet('not a url', DEFAULT_IMAGE_WIDTHS, undefined, true)).toBeUndefined()
  })

  it('honours custom widths and drops invalid or duplicate entries', () => {
    expect(buildImageSrcSet(REMOTE_IMAGE, [96, 192, 192, 0, 1.5], undefined, true)).toBe(
      [96, 192]
        .map((width) => `${optimizeImageUrl(REMOTE_IMAGE, { width, ...PROXY })} ${width}w`)
        .join(', '),
    )
    expect(buildImageSrcSet(REMOTE_IMAGE, [], undefined, true)).toBeUndefined()
  })
})
