import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const baseStyles = await readFile(resolve(process.cwd(), 'src/styles/base.css'), 'utf8')

describe('floating WhatsApp button styles', () => {
  it('lifts the button above a visible PWA install banner while keeping it on the right', () => {
    expect(baseStyles).toContain(':root:has(.pwa-install-banner.pwa-visible) .floating-whatsapp-button')
    expect(baseStyles).toContain('bottom: calc(8rem + env(safe-area-inset-bottom, 0px));')
  })

  it('respects the global reduced-motion preference', () => {
    expect(baseStyles).toContain('@media (prefers-reduced-motion: reduce)')
    expect(baseStyles).toContain('transition-duration: 0.01ms !important;')
  })
})
