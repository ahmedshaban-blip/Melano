/** Resting position. Same unit as the start so Framer interpolates directly. */
export const HERO_REST_X = '0vw'

/** Delay between the heading, the body and the CTA, in seconds. */
export const HERO_STAGGER = 0.09

/**
 * Wait after the gate opens before the entrance starts.
 *
 * The gate opens on the first frame of the splash's 250ms fade. This short wait
 * lets the fade get under way so the entrance is seen arriving through it
 * instead of its first frames playing under a still-opaque overlay.
 */
export const HERO_ENTER_DELAY = 0.02

const HERO_EASE = [0.33, 1, 0.68, 1]
// A full-viewport travel needs more time than the old 32vw glide or it reads as
// a snap. 1s keeps the same decelerating arrival across the longer distance.
const HERO_DURATION = 1

/**
 * Builds the three `motion.*` prop objects from the shared choreography inputs.
 * The start offset is injected so `HERO_SLIDE_X` can stay authored in the page
 * module the tests read.
 *
 * @param {object} input
 * @param {boolean} input.ready  Whether the reveal gate is open.
 * @param {boolean} input.reduceMotion  Whether the user asked for reduced motion.
 * @param {string} input.slideX  Start offset for the entrance.
 * @returns {{heading: object, body: object, cta: object}} props for the three
 *   `motion.*` elements, ready to spread onto the elements.
 */
export function buildHeroEntrance({ ready, reduceMotion, slideX }) {
  const duration = reduceMotion ? 0 : HERO_DURATION
  const delay = reduceMotion ? 0 : HERO_ENTER_DELAY
  // The stagger is part of the choreography, not part of the transition, so it
  // goes to zero too — otherwise a reduced-motion user still waits 270ms for
  // the CTA, which is the exact thing they asked not to happen.
  const stagger = reduceMotion ? 0 : HERO_STAGGER

  const hidden = { opacity: 0, x: slideX }
  const shown = { opacity: 1, x: HERO_REST_X }

  return {
    // The heading carries no opacity key at all, in either state. It is the
    // LCP element, and a text node is only reported as painted once it paints,
    // so an `opacity: 0` start would push LCP out by the full animation — 650ms
    // when the whole block faded in together. Translating keeps it visible from
    // its first painted frame.
    heading: {
      initial: { x: slideX },
      animate: { x: ready ? HERO_REST_X : slideX },
      transition: { duration, delay, ease: HERO_EASE },
    },
    body: {
      initial: hidden,
      animate: ready ? shown : hidden,
      transition: { duration, delay: delay + stagger, ease: HERO_EASE },
    },
    cta: {
      initial: hidden,
      animate: ready ? shown : hidden,
      transition: { duration, delay: delay + stagger * 2, ease: HERO_EASE },
    },
  }
}
