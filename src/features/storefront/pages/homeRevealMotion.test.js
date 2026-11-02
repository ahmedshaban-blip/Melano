// Guards the mobile-smoothness contract for the home reveal animations.
//
// Why a source-level test rather than a render test: the defect being guarded
// against is authored props on `motion.*` elements — specifically a `scale`
// mixed into an opacity+translate reveal. A scale animation re-rasters the whole
// translated subtree at a new raster scale every frame, which is the dominant
// dropped-frame cost on a phone at exactly the moment several sections settle.
// Rendering and reading computed styles cannot see `scale` unless the animation
// actually runs (jsdom runs none), so the authored source is the real contract.
//
// Comments are stripped before parsing so the prose above (which names the
// properties) is not mistaken for the properties being asserted on.
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const readSource = (relativePath) => readFile(join(import.meta.dirname, relativePath), 'utf8')

const stripComments = (source) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')

describe('home reveal motion contract', () => {
  it('does not scale any large home entrance reveal (opacity + translate only)', async () => {
    // `motion.a` is deliberately excluded: the WhatsApp CTA is an inline button
    // whose `scale` is part of its interactive identity (`whileHover`/`whileTap`
    // scale as well) and scaling a ~250px button is negligible. The rule is
    // about large subtrees — sections, grids and full-width blocks.
    const LARGE_ELEMENTS = /<motion\.(section|div|h1|h2|p|ul|li|article)\b[\s\S]*?initial=\{\{([^}]*)\}\}/g

    for (const file of ['homeMotion.jsx', 'PromotionBanner.jsx', 'HomeBrandContact.jsx']) {
      const source = stripComments(await readSource(`../components/home/${file}`))

      const entranceScale = [...source.matchAll(LARGE_ELEMENTS)]
        .filter((match) => /\bscale\s*:/.test(match[2]))
        .map((match) => `${file}: ${match[1]}`)

      expect(entranceScale).toEqual([])
    }
  })

  it('keeps the hero entrance travelling a finite numeric distance', async () => {
    const source = stripComments(await readSource('./heroEntrance.js'))
    expect(source).toMatch(/HERO_SLIDE_X\s*=\s*'[\d.]+(vw|px|%|rem)'/)
    expect(source).not.toMatch(/HERO_SLIDE_X\s*=\s*'.*\(/)
  })
})
