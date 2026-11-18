import { useRef } from 'react'
import { useInView, useMotionValue, useSpring } from 'framer-motion'
import { useRevealGate } from '../../../../shared/utils/revealGate.js'
import { useScrollParallaxEnabled } from '../../../../shared/hooks/useScrollParallaxEnabled.js'
import { usePrefersReducedMotion } from '../../../../shared/hooks/usePrefersReducedMotion.js'
import { heroEntrance } from '../../pages/heroEntrance.js'
import { canHoverPointer } from './heroPointerHover.js'

export function useCinematicHero() {
  const heroRef = useRef(null)
  const isHeroInView = useInView(heroRef, { amount: 0.1 })
  const parallaxEnabled = useScrollParallaxEnabled()
  const reduceMotion = usePrefersReducedMotion()
  // Gated like every other reveal on this page. The splash is opaque and the
  // outlet is mounted behind it, so an ungated entrance plays out while nobody
  // can see it and finishes before the splash lifts.
  const ready = useRevealGate()
  const entrance = heroEntrance({ ready, reduceMotion })

  /* No hand-written compositor promotion here. Framer Motion already promotes
     an element to its own layer for the duration of a `transform` animation and
     releases it when the animation settles (`WillChangeMotionValue` in
     framer-motion v12 writes `will-change: transform` on start and `auto` on
     completion). A hand-written `will-change` would therefore duplicate that
     work and — worse — its release depends on `onAnimationComplete` firing,
     which is not guaranteed on a backgrounded tab; a leak there would hold a
     full-size hero layer alive for the whole session, the exact GPU-memory
     failure called out at `.home-hero>picture` in utilities.css. */

  // Pure Framer Motion spring values for pointer parallax — ZERO React
  // re-renders. These live here rather than in ParallaxHeroPicture because the
  // pointer handlers live here, and springs subscribe to no layout, so building
  // them costs nothing even when the scroll-linked child is not mounted.
  const rawMouseX = useMotionValue(0)
  const rawMouseY = useMotionValue(0)
  const smoothMouseX = useSpring(rawMouseX, { stiffness: 90, damping: 25 })
  const smoothMouseY = useSpring(rawMouseY, { stiffness: 90, damping: 25 })

  const handlePointerMove = (event) => {
    if (event.pointerType === 'touch' || !canHoverPointer()) return

    const bounds = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 18
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 14

    rawMouseX.set(x)
    rawMouseY.set(y)
  }

  const handlePointerLeave = () => {
    rawMouseX.set(0)
    rawMouseY.set(0)
  }

  return {
    heroRef,
    isHeroInView,
    ready,
    parallaxEnabled,
    entrance,
    smoothMouseX,
    smoothMouseY,
    handlePointerMove,
    handlePointerLeave,
  }
}
