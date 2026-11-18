// `import.meta.dirname` rather than `process.cwd()` (an eslint `no-undef` in
// this config) or `import.meta.url` (Vite rewrites that to a non-file URL
// under Vitest, so `fs` rejects it). Importing the stylesheet directly does not
// work either: the test config leaves CSS unprocessed, so it arrives empty.
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readStylesheet } from '../test/readStylesheet.js'

const utilities = await readStylesheet(join(import.meta.dirname, 'utilities.css'))

// Comments are stripped before parsing: several rules in this stylesheet carry
// prose that mentions selectors and property names, and a naive regex reads
// that prose as a selector.
const css = utilities.replace(/\/\*[\s\S]*?\*\//g, '')

// Every top-level `selector-list { body }` block in the sheet, flattened so a
// grouped selector is matched on each of its own members.
const rules = [...css.matchAll(/(?<selectors>[^{}]+)\{(?<body>[^}]*)\}/g)].flatMap((match) =>
  match.groups.selectors
    .split(',')
    .map((selector) => selector.trim())
    .filter(Boolean)
    .map((selector) => ({ selector, body: match.groups.body })),
)

function animationValues(body) {
  return [...body.matchAll(/(?:^|[;{])\s*animation:\s*([^;]*)/g)].map((match) =>
    match[1].trim(),
  )
}

function selectorsAnimating(name) {
  return rules
    .filter((rule) => animationValues(rule.body).some((value) => value.includes(name)))
    .map((rule) => rule.selector)
}

// Framer Motion wrappers that already own the entrance for a visual group.
// Each of these is a `motion.*` element animated with opacity + transform.
const FRAMER_OWNED_GROUPS = [
  '.home-section-heading',
  '.home-centered-heading',
  '.home-promo__content',
]

describe('homepage performance-oriented styles', () => {
  it('does not keep the full-viewport hero image permanently promoted', () => {
    const heroPictureRules = rules.filter((rule) => rule.selector.startsWith('.home-hero>picture'))
    expect(heroPictureRules.length).toBeGreaterThan(0)
    expect(heroPictureRules.map((rule) => rule.body).join('\n')).not.toContain('will-change')
  })

  it('uses a static promo overlay instead of backdrop-filter over a moving image', () => {
    const promoScrim = rules.filter((rule) => rule.selector === '.home-promo>span')
    expect(promoScrim.length).toBeGreaterThan(0)
    expect(promoScrim.map((rule) => rule.body).join('\n')).not.toContain('backdrop-filter')
  })

  it('leaves a single owner for the entrance of every Framer-animated heading group', () => {
    for (const group of FRAMER_OWNED_GROUPS) {
      const stillKeyframed = selectorsAnimating('text-lift-in').filter((selector) =>
        selector.startsWith(group),
      )
      expect({ group, stillKeyframed }).toEqual({ group, stillKeyframed: [] })

      // No rule anywhere in the sheet (media queries included) may give these
      // children an animation other than the explicit `none` reset.
      const animated = rules.filter(
        (rule) =>
          rule.selector.startsWith(group) &&
          animationValues(rule.body).some((value) => value !== 'none'),
      )
      expect({ group, animated: animated.map((rule) => rule.selector) }).toEqual({
        group,
        animated: [],
      })
    }
  })

  it('keeps the CSS entrance for groups Framer Motion does not animate', () => {
    expect(selectorsAnimating('text-lift-in')).toContain('.section-header h1')
  })

  it('still defines the keyframes used by the remaining CSS entrance', () => {
    expect(css).toContain('@keyframes text-lift-in')
  })
})
