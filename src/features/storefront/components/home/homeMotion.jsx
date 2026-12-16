import { Children, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { useRevealGate } from '../../../../shared/utils/revealGate.js'
import { useFrameGate } from '../../../../shared/hooks/useFrameGate.js'
import { cardStaggerCap, cardStaggerDelay, revealTransition, REVEAL_CARD_HOVER } from './homeRevealConstants.js'

export { SectionSkeleton } from './SectionSkeleton.jsx'

/* ScrollReveal animates opacity + translate only (never scale) to avoid
   per-frame raster scale invalidation on large subtrees. */
export function ScrollReveal({ children, className, delay = 0, direction = 'right', once = true }) {
  const initialX = direction === 'right' ? 48 : direction === 'left' ? -48 : 0
  const initialY = direction === 'up' ? 36 : 0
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

/* One IntersectionObserver per grid, with a compact translate distance to keep
   composited layer travel light while preserving the directional arrival. */
export function RevealGrid({ children, className, itemClassName, direction = 'right', hoverEffect }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: 0.15 })
  const ready = useRevealGate()
  const shouldAnimate = useFrameGate(ready && isInView)

  return (
    <div ref={ref} className={className}>
      {Children.map(children, (child, index) => {
        const itemDirection = typeof direction === 'function' ? direction(index) : direction
        const x = itemDirection === 'right' ? 40 : -40
        const resolvedClassName = typeof itemClassName === 'function' ? itemClassName(index) : itemClassName

        return (
          <motion.div
            className={resolvedClassName}
            initial={{ opacity: 0, x, y: 20 }}
            animate={shouldAnimate ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x, y: 20 }}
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
