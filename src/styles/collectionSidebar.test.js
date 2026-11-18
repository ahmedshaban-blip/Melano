// Regression guard for a pre-existing defect: the desktop product-filters
// sidebar could be taller than the viewport. A `position: sticky` box taller
// than the scrollport cannot pin cleanly — its lower filters stay cut off below
// the fold and the box releases mid-list, which reads as the sidebar moving /
// flickering while scrolling. It must be given the space below its sticky
// offset as a FIXED height so the panel fills the page height while scrolling
// and its filters scroll inside instead. Fixed — not a content-sized height or
// a `max-height` — so a filter group arriving with the products/brands can
// never resize the panel and re-flow the page underneath it.
//
// jsdom applies no layout, so this pins the declaration contract that produces
// the fix, the same way the other stylesheet-contract tests do.
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readStylesheet } from '../test/readStylesheet.js'

const css = (await readStylesheet(join(import.meta.dirname, 'editorial-atelier.css'))).replace(
  /\/\*[\s\S]*?\*\//g,
  '',
)

describe('collection filters sidebar (desktop)', () => {
  it('keeps the sidebar sticky', () => {
    expect(css).toMatch(/\.collection-sidebar\s*\{[^}]*position:\s*sticky/)
  })

  it('fixes the panel to the viewport below its sticky offset so it can still pin', () => {
    const desktop = css.match(/@media \(min-width: 901px\)\s*\{([\s\S]*?)\n\}/)
    expect(desktop).toBeTruthy()
    expect(desktop[1]).toMatch(/\.collection-sidebar\s*\{[^}]*height:\s*max\(12rem,\s*calc\(100dvh/)
    expect(desktop[1]).toMatch(/overflow-y:\s*auto/)
  })
})
