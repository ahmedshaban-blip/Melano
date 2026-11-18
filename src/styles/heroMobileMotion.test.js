// Guards the hero mobile-motion contract — the two costs round 2 removed from
// the moving hero panel, which round 1's distance/duration changes did not touch.
//
// 1. The 40px-blur `text-shadow` on the hero heading was painted into the
//    heading's own raster, so it was re-rastered on every frame of the slide.
//    It must be held off during the arrival and restored after settle.
// 2. The mobile hero panel was absolutely positioned and centre-pinned with
//    `top: 0; bottom: 0; margin-block: auto`, which over-constrains an
//    auto-height box and stretched it to the full hero height, so the large
//    semi-transparent panel blended a ~full-screen area on every frame. The
//    mobile rule must not do that.
//
// Comments are stripped before parsing so the prose above is not read as CSS.
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readStylesheet } from '../test/readStylesheet.js'

const read = (name) => readStylesheet(join(import.meta.dirname, name))
const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '')

describe('hero mobile-motion contract', () => {
  it('holds the hero heading shadow off during the arrival and restores it after', async () => {
    const css = strip(await read('utilities.css'))

    const base = css.match(/\.home-hero__content h1\s*\{([^}]*)\}/)
    expect(base).toBeTruthy()
    // The moving layer must not carry a big-blur shadow while it slides.
    expect(base[1]).not.toMatch(/text-shadow:\s*var\(--text-heading-shadow-strong\)/)
    expect(base[1]).toMatch(/text-shadow:\s*none/)

    // ...and the shadow must come back once the entrance has settled.
    const settled = css.match(/\.home-hero--entered \.home-hero__content h1\s*\{([^}]*)\}/)
    expect(settled).toBeTruthy()
    expect(settled[1]).toMatch(/text-shadow:\s*var\(--text-heading-shadow-strong\)/)
  })

  it('does not stretch the mobile hero panel to the hero height', async () => {
    const css = strip(await read('../styles/editorial-atelier.css'))
    const mobile = css.match(/@media \(max-width: 900px\)\s*\{([\s\S]*?)\n\}/)
    expect(mobile).toBeTruthy()

    const panel = mobile[1].match(/\.home-hero__content\s*\{([^}]*)\}/)
    expect(panel).toBeTruthy()
    // `top: 0` together with `bottom: 0` is what stretched the box.
    expect(panel[1]).not.toMatch(/bottom:\s*0\s*;/)
    expect(panel[1]).toMatch(/position:\s*relative/)
  })
})
