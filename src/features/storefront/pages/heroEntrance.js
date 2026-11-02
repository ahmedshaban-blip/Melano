/* The hero entrance, as a pure function of two inputs.
 *
 * Why it is not inline JSX
 * ------------------------
 * Three elements have to stay in lockstep: if the body fades but the CTA does
 * not, or the stagger drifts between them, the block reads as three unrelated
 * things arriving instead of one. They were three hand-written `motion.*`
 * elements with hand-copied transitions, and that is exactly the kind of thing
 * that rots silently. Deriving all three from one call makes drift impossible
 * and makes the rules below — no opacity on the heading, no ordering change
 * under reduced motion — assertable in isolation.
 *
 * Why the entrance is gated at all
 * --------------------------------
 * The home splash is an opaque overlay that covers the page while the route
 * outlet is already mounted behind it, and `RootLayout` holds the reveal gate
 * for exactly that window. An ungated hero entrance therefore plays out behind
 * the splash and has finished before the splash lifts — the user never sees it.
 */

/** Start offset: a short glide in from the right, not a cross-screen marathon.
 *  A full `100vw` translate dragged a nearly full-width, bordered, shadowed box
 *  (plus its `::before` frame and a huge Arabic heading) across the whole
 *  viewport every frame — the single biggest source of dropped frames on a
 *  phone, where the box is widest relative to the screen. `32vw` keeps the same
 *  side and the same "arrives from the right" read while roughly a third of the
 *  old painted travel. It stays a plain `vw` value on purpose: Framer Motion
 *  interpolates `x` between two `vw` values numerically, whereas a CSS function
 *  such as `min(...)` is not a unit it can tween against `HERO_REST_X` and the
 *  element ends up stuck at its start offset. `.home-hero` is `overflow: hidden`,
 *  so the clipped start still appears out of nowhere without needing an opacity
 *  fade on the heading. */
export const HERO_SLIDE_X = '32vw'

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
// The travel is a short glide now, so 0.72s reads as a glide at this distance
// without holding a large layer promoted any longer than it needs to be.
const HERO_DURATION = 0.72

/**
 * @param {object} input
 * @param {boolean} input.ready  Whether the reveal gate is open.
 * @param {boolean} input.reduceMotion  Whether the user asked for reduced motion.
 * @returns {{heading: object, body: object, cta: object}} props for the three
 *   `motion.*` elements, ready to spread onto the elements.
 */
export function heroEntrance({ ready, reduceMotion }) {
  const duration = reduceMotion ? 0 : HERO_DURATION
  const delay = reduceMotion ? 0 : HERO_ENTER_DELAY
  // The stagger is part of the choreography, not part of the transition, so it
  // goes to zero too — otherwise a reduced-motion user still waits 270ms for
  // the CTA, which is the exact thing they asked not to happen.
  const stagger = reduceMotion ? 0 : HERO_STAGGER

  const hidden = { opacity: 0, x: HERO_SLIDE_X }
  const shown = { opacity: 1, x: HERO_REST_X }

  return {
    // The heading carries no opacity key at all, in either state. It is the
    // LCP element, and a text node is only reported as painted once it paints,
    // so an `opacity: 0` start would push LCP out by the full animation — 650ms
    // when the whole block faded in together. Translating keeps it visible from
    // its first painted frame.
    heading: {
      initial: { x: HERO_SLIDE_X },
      animate: { x: ready ? HERO_REST_X : HERO_SLIDE_X },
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
