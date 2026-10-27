import { describe, expect, it } from 'vitest'
import { DEFAULT_IMAGE_WIDTHS, buildImageSrcSet } from './imageSrcSet.js'

const SUPABASE_PUBLIC_URL =
  'https://abcdefghijklmnop.supabase.co/storage/v1/object/public/product-images/cream-01.jpg'
const SUPABASE_RENDER_BASE =
  'https://abcdefghijklmnop.supabase.co/storage/v1/render/image/public/product-images/cream-01.jpg'

describe('buildImageSrcSet', () => {
  it('exposes the documented default widths', () => {
    expect(DEFAULT_IMAGE_WIDTHS).toEqual([400, 800, 1200])
  })

  it('rewrites a Supabase public object URL onto the render endpoint with three candidates', () => {
    expect(buildImageSrcSet(SUPABASE_PUBLIC_URL)).toBe(
      [
        `${SUPABASE_RENDER_BASE}?width=400 400w`,
        `${SUPABASE_RENDER_BASE}?width=800 800w`,
        `${SUPABASE_RENDER_BASE}?width=1200 1200w`,
      ].join(', '),
    )
  })

  it('merges the width parameter with an existing Supabase query string', () => {
    const result = buildImageSrcSet(`${SUPABASE_PUBLIC_URL}?v=2`)

    expect(result).toBe(
      [
        `${SUPABASE_RENDER_BASE}?v=2&width=400 400w`,
        `${SUPABASE_RENDER_BASE}?v=2&width=800 800w`,
        `${SUPABASE_RENDER_BASE}?v=2&width=1200 1200w`,
      ].join(', '),
    )
  })

  it('appends width candidates to Shopify /cdn/shop/ URLs with the right separator', () => {
    expect(buildImageSrcSet('https://acme.myshopify.com/cdn/shop/files/cream.jpg')).toBe(
      [
        'https://acme.myshopify.com/cdn/shop/files/cream.jpg?width=400 400w',
        'https://acme.myshopify.com/cdn/shop/files/cream.jpg?width=800 800w',
        'https://acme.myshopify.com/cdn/shop/files/cream.jpg?width=1200 1200w',
      ].join(', '),
    )

    expect(buildImageSrcSet('https://cdn.shopify.com/cdn/shop/files/cream.jpg?v=1699')).toBe(
      [
        'https://cdn.shopify.com/cdn/shop/files/cream.jpg?v=1699&width=400 400w',
        'https://cdn.shopify.com/cdn/shop/files/cream.jpg?v=1699&width=800 800w',
        'https://cdn.shopify.com/cdn/shop/files/cream.jpg?v=1699&width=1200 1200w',
      ].join(', '),
    )
  })

  it('returns undefined for hosts that ignore width parameters', () => {
    expect(buildImageSrcSet('https://media.zid.store/thumbs/1/2/cream.jpeg')).toBeUndefined()
    expect(
      buildImageSrcSet('https://sanosanegypt.com/wp-content/uploads/2024/01/cream.png'),
    ).toBeUndefined()
    expect(
      buildImageSrcSet('https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcABC'),
    ).toBeUndefined()
  })

  it('returns undefined for missing or malformed input', () => {
    expect(buildImageSrcSet('')).toBeUndefined()
    expect(buildImageSrcSet('   ')).toBeUndefined()
    expect(buildImageSrcSet(null)).toBeUndefined()
    expect(buildImageSrcSet(undefined)).toBeUndefined()
    expect(buildImageSrcSet(42)).toBeUndefined()
    expect(buildImageSrcSet({ url: SUPABASE_PUBLIC_URL })).toBeUndefined()
  })

  it('returns undefined for local, data, and blob URLs', () => {
    expect(buildImageSrcSet('/images/hero.avif')).toBeUndefined()
    expect(buildImageSrcSet('images/product-unavailable.jpeg')).toBeUndefined()
    expect(buildImageSrcSet('data:image/png;base64,iVBORw0KGgo=')).toBeUndefined()
    expect(buildImageSrcSet('blob:https://acme.myshopify.com/abc')).toBeUndefined()
  })

  it('honours a caller-supplied width list and drops invalid entries', () => {
    expect(buildImageSrcSet(SUPABASE_PUBLIC_URL, [200, 200, 0, -1, 1.5, 640])).toBe(
      [`${SUPABASE_RENDER_BASE}?width=200 200w`, `${SUPABASE_RENDER_BASE}?width=640 640w`].join(
        ', ',
      ),
    )
    expect(buildImageSrcSet(SUPABASE_PUBLIC_URL, [])).toBeUndefined()
    expect(buildImageSrcSet(SUPABASE_PUBLIC_URL, 'large')).toBeUndefined()
  })

  it('does not stack a second width parameter on an already-sized URL', () => {
    expect(buildImageSrcSet(`${SUPABASE_PUBLIC_URL}?width=800`)).toBeUndefined()
  })
})
