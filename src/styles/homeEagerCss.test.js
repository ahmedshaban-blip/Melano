// Guards Home against the lazy-route CSS leak. The home route ships an eager
// stylesheet (storefront-home.css) while every other storefront route pulls
// storefront-extra.css lazily; Vite appends the lazy chunk to <head> after the
// eager one and never removes it, so ANY home-page rule that lives only in the
// lazy bundle changes Home's look the first time a visitor opens another route
// and comes back. This bit Home three times: the ≤1100px 3-column grid and the
// logo plate (part-07), the ≤900px container width (part-89), and the product
// media frame + ≤640px category-card reshape (part-05/part-11). The contract
// below fails when a home-page class is styled by the lazy barrel but missing
// from the eager one.
//
// Comments are stripped before parsing so the prose above is not read as CSS.
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readStylesheet } from '../test/readStylesheet.js'

const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '')

// Classes actually rendered by the Home page (features/storefront home tree).
const HOME_CLASSES = [
  'home-section',
  'home-container',
  'home-section-heading',
  'home-category-grid',
  'home-category-card',
  'home-category-card-wrap',
  'home-arrivals-grid',
  'home-sale-grid',
  'home-product__media',
  'product-card__media',
  'home-logo__mark',
  'home-footer__grid',
  'home-hero',
  'home-brands',
  'home-newsletter',
  'home-promo',
  'site-footer',
]

describe('home eager-css contract', () => {
  it('styles every home class eagerly — nothing home-critical may live only in the lazy chunk', async () => {
    const eager = strip(await readStylesheet(join(import.meta.dirname, 'storefront-home.css')))
    const lazy = strip(await readStylesheet(join(import.meta.dirname, 'storefront-extra.css')))
    const missing = HOME_CLASSES.filter((cls) => lazy.includes(`.${cls}`) && !eager.includes(`.${cls}`))
    expect(
      missing,
      `Home styles found only in the lazy chunk — they change Home's look after any route visit: ${missing.join(', ')}`,
    ).toEqual([])
  })
})
