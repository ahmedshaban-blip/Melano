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

/** Start offset: a full viewport, so each line genuinely enters from off-screen.
 *
 *  Why `100vw` and not the old `32vw`
 *  ---------------------------------
 *  `32vw` was chosen when the entrance translated the whole hero panel — a
 *  nearly full-width box carrying a border, a box-shadow and a `::before`
 *  frame. Moving that much painted area is what made a wide slide the dominant
 *  dropped-frame cost on a phone, so the travel was cut to a short glide.
 *
 *  The panel no longer moves. Only its three text children (`h1`, `p`, `.cta`)
 *  translate now, and the 40px-blur heading shadow is held off while they move
 *  (see `.home-hero__content h1` in utilities.css). A `100vw` translate of a few
 *  text layers is a fraction of the old per-frame paint, so the entrance can
 *  afford the distance the design actually wants: the content arrives from
 *  beyond the screen edge instead of materialising partway across it.
 *
 *  It has to be a full viewport, not a smaller fraction: the panel is anchored
 *  to the right edge, so the distance a line must travel to clear the screen is
 *  (viewport width − its left offset), which peaks near the tablet breakpoint at
 *  ~94vw. Anything less leaves the leading edge of the first line visible at
 *  load. A plain `vw` value is required — Framer Motion interpolates `x` between
 *  two `vw` values numerically, whereas a CSS function such as `min(...)` is not
 *  a unit it can tween against `HERO_REST_X`, and the element ends up stuck at
 *  its start offset. `.home-hero` is `overflow: hidden`, so the clipped start
 *  appears out of nowhere without an opacity fade on the heading. */
export const HERO_SLIDE_X = '100vw'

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
