import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readStylesheet } from '../test/readStylesheet.js'

const baseStyles = await readStylesheet(resolve(process.cwd(), 'src/styles/base.css'))

describe('floating WhatsApp button styles', () => {
  it('lifts the button above a visible PWA install banner using the measured clearance', () => {
    expect(baseStyles).toContain('.pwa-install-banner.pwa-visible ~ .floating-whatsapp-button')
    // The offset is the banner's measured height (--pwa-banner-clearance),
    // published in JS, not a fixed constant — the banner's height varies with
    // its message and font, and a fixed value under-cleared it.
    expect(baseStyles).toContain('var(--pwa-banner-clearance')
  })

  it('respects the global reduced-motion preference', () => {
    expect(baseStyles).toContain('@media (prefers-reduced-motion: reduce)')
    expect(baseStyles).toContain('transition-duration: 0.01ms !important;')
  })
})
