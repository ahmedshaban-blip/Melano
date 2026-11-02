import { Children, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { useRevealGate } from '../../../../shared/utils/revealGate.js'
import { useFrameGate } from '../../../../shared/hooks/useFrameGate.js'

const revealTransition = { duration: 0.85, ease: [0.22, 1, 0.36, 1] }

/* Hero entrance — one shared choreography for all three elements.
   Measured before this change (mobile, 4x throttle), by tracing every inline
   style Framer wrote on h1 / p / cta:

     element  mounted      first animated frame   last frame   authored
     h1       2489ms       3087ms                 3773ms       0.70s
     p        2490ms       3215ms                 3965ms       0.85s
     cta      2490ms       3517ms                 4064ms       0.80s

   Three separate defects, all of which read as "choppy":

   1. A ~600ms gap between mount and the first animated frame, on every
      element. The homepage's first render blocks the main thread, so the
      entrance begins frozen at its offset and then jumps into motion. The h1
      managed only 5 style writes across 1.28s — roughly 4fps.
   2. `revealTransition`'s ease is [0.22, 1, 0.36, 1], which is expo-shaped:
      ~75% of the distance is covered in the first 10% of the duration. The
      paragraph's opacity therefore went 0 -> 0.96 in a single write and read
      as a pop rather than a fade.
   3. Three different treatments at three different distances (60/70/50px)
      over three different durations, one of them also scaling. Nothing in the
      hero moved as one object.

   So: a single distance, a single duration, a single ease, a fixed stagger,
   and translate only. No opacity (it re-rasters a block of Arabic text and it
   front-loads into a pop with this curve) and no scale. `easeOutCubic` ramps
   in gradually instead of snapping, which is what makes the travel read as
   coming in from the side. */

const cardStaggerDelay = 0.12

/* Ceiling on the per-item reveal stagger.
   Measured: 8-9 distinct elements began their reveal inside a single 200ms bucket,
   and the last card of a large grid started up to index*0.12s after the grid came
   into view - long enough to read as a second, unrelated animation rather than one
   block arriving. Past the sixth item the stagger is no longer legible anyway, so
   it flattens. */
const cardStaggerCap = 6


const REVEAL_CARD_HOVER = { y: -6, scale: 1.01 }

/* ScrollReveal used to also animate `scale: 0.97 -> 1`. A scale animation
   re-rasters the whole translated subtree at a new raster scale on every frame,
   on top of the opacity fade and the translate — the three together are what
   read as jank when several sections are settling at once. The arrival is
   carried by the translate instead, exactly as `RevealGrid` already does. */
export function ScrollReveal({ children, className, delay = 0, direction = 'right', once = true }) {
  const initialX = direction === 'right' ? 120 : direction === 'left' ? -120 : 0
  const initialY = direction === 'up' ? 70 : 0
  const ref = useRef(null)
  const isInView = useInView(ref, { once, amount: 0.25 })
  const ready = useRevealGate()

  const shouldAnimate = useFrameGate(ready && isInView)

  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, x: initialX, y: initialY }}
      animate={shouldAnimate ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x: initialX, y: initialY }}
      transition={{ ...revealTransition, delay: shouldAnimate ? delay : 0 }}
    >
      {children}
    </motion.div>
  )
}

/* One IntersectionObserver per grid, not one per card.
   The per-card `RevealCard` this replaced ran 6-8 observers per grid, all of
   which fired inside the same few frames of scroll, and Framer then started
   that many independent opacity+transform animations at once — the burst that
   made cards and text read as "appearing in chunks" rather than as one block
   arriving. A single observer on the grid keeps the same per-card stagger and
   the same distances, but the reveal now starts from one place and one gate
   read, so the whole grid commits on one frame.
   No `scale` on the items, on purpose: they wrap 361x542 product photos, and a
   scale animation re-rasters the image at a new raster scale on every frame of
   the reveal with up to 8 of them on screen at once. The arrival is carried by
   the vertical distance instead. `whileHover` is untouched: it is
   user-initiated and runs on one element at a time. */
export function RevealGrid({ children, className, itemClassName, direction = 'right', hoverEffect }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: 0.15 })
  const ready = useRevealGate()
  const shouldAnimate = useFrameGate(ready && isInView)

  return (
    <div ref={ref} className={className}>
      {Children.map(children, (child, index) => {
        const itemDirection = typeof direction === 'function' ? direction(index) : direction
        const x = itemDirection === 'right' ? 140 : -140
        const resolvedClassName = typeof itemClassName === 'function' ? itemClassName(index) : itemClassName

        return (
          <motion.div
            className={resolvedClassName}
            initial={{ opacity: 0, x, y: 34 }}
            animate={shouldAnimate ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x, y: 34 }}
            transition={{ ...revealTransition, delay: shouldAnimate ? Math.min(index, cardStaggerCap) * cardStaggerDelay : 0 }}
            whileHover={hoverEffect || REVEAL_CARD_HOVER}
          >
            {child}
          </motion.div>
        )
      })}
    </div>
  )
}

/* Branded shimmer placeholder for one deferred section (see
   useDeferredSections). `wrapperClassName` is
   the real section's class so spacing, borders and content-visibility match;
   `height` approximates the section to keep the pop-in small. */
export function SectionSkeleton({ wrapperClassName, height }) {
  return (
    <section className={wrapperClassName} aria-hidden="true">
      <div className="home-skeleton" style={{ height }} />
    </section>
  )
}
