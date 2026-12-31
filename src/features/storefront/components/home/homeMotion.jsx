import { Children, useRef } from 'react'
import { useInView } from 'framer-motion'
import { useRevealGate } from '../../../../shared/utils/revealGate.js'
import { useFrameGate } from '../../../../shared/hooks/useFrameGate.js'
import { cardStaggerCap, cardStaggerDelay, REVEAL_CARD_HOVER } from './homeRevealConstants.js'

export { SectionSkeleton } from './SectionSkeleton.jsx'

/* CSS transitions (home-reveal.css) drive the entrance on the compositor with
   the same distance, duration, easing and stagger the Framer props used, so
   first-scroll reveals no longer write inline transforms from the main thread.
   Opacity + translate only (never scale) to avoid subtree re-raster. */
export function ScrollReveal({ children, className, delay = 0, direction = 'right', once = true }) {
  const initialX = direction === 'right' ? 48 : direction === 'left' ? -48 : 0
  const initialY = direction === 'up' ? 36 : 0
  const ref = useRef(null)
  const isInView = useInView(ref, { once, amount: 0.25 })
  const ready = useRevealGate()

  const shouldAnimate = useFrameGate(ready && isInView)

  return (
    <div
      ref={ref}
      className={`${className} home-reveal${shouldAnimate ? ' home-reveal--visible' : ''}`}
      style={{
        '--reveal-x': `${initialX}px`,
        '--reveal-y': `${initialY}px`,
        '--reveal-delay': `${shouldAnimate ? delay : 0}s`,
      }}
    >
      {children}
    </div>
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
        const hover = hoverEffect || REVEAL_CARD_HOVER
        const delay = Math.min(index, cardStaggerCap) * cardStaggerDelay

        return (
          <div
            className={`${resolvedClassName || ''} home-reveal home-reveal--hover${shouldAnimate ? ' home-reveal--visible' : ''}`}
            style={{
              '--reveal-x': `${x}px`,
              '--reveal-y': '20px',
              '--reveal-delay': `${shouldAnimate ? delay : 0}s`,
              '--hover-y': `${hover.y}px`,
              '--hover-scale': hover.scale,
            }}
          >
            {child}
          </div>
        )
      })}
    </div>
  )
}
