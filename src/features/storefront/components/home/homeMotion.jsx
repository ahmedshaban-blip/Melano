import { Children, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { useRevealGate } from '../../../../shared/utils/revealGate.js'
import { useFrameGate } from '../../../../shared/hooks/useFrameGate.js'
import { cardStaggerCap, cardStaggerDelay, revealTransition, REVEAL_CARD_HOVER } from './homeRevealConstants.js'

export { SectionSkeleton } from './SectionSkeleton.jsx'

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
