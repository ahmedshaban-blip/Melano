import { useRef } from 'react'
import { motion, useInView, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useRevealGate } from '../../../../shared/utils/revealGate.js'
import { useScrollParallaxEnabled } from '../../../../shared/hooks/useScrollParallaxEnabled.js'
import { usePrefersReducedMotion } from '../../../../shared/hooks/usePrefersReducedMotion.js'
import { heroEntrance } from '../../pages/heroEntrance.js'

// Hover capability is fixed for a given device, but the pointer handler used to
// re-evaluate window.matchMedia on every single pointermove. Resolve it once
// per document instead.
let hoverCapable = null
function canHoverPointer() {
  if (hoverCapable === null && typeof window !== 'undefined') {
    hoverCapable = window.matchMedia('(hover: hover)').matches
  }
  return hoverCapable === true
}

// The hero image is a full-viewport raster. A scroll-linked `scale` forces the
// compositor to re-raster it at a new raster scale on every frame of the first
// 800px of scroll, which is what the CPU profile was actually spending its
// time on (43.5% style/layout/paint/raster vs 5.5% JS). A constant scale is
// written to the element once and the layer is rastered once. 1.06 sits
// between the old 1.035 and 1.12 so the hero still reads as a slight zoom.
const HERO_BASE_SCALE = 1.06

const HERO_SOURCES = (
  <>
    <source srcSet="/images/hero_pink_cosmetics.avif" type="image/avif" />
    <source srcSet="/images/hero_pink_cosmetics.webp" type="image/webp" />
    <img src="/images/hero_pink_cosmetics.webp" alt="خلفية مستحضرات تجميل فاخرة" width="1600" height="1600" loading="eager" fetchPriority="high" decoding="async" sizes="100vw" />
  </>
)

function StaticHeroPicture() {
  // A constant scale, written once. No motion value, so no scroll subscription.
  return (
    <motion.picture style={{ scale: HERO_BASE_SCALE }}>
      {HERO_SOURCES}
    </motion.picture>
  )
}

function ParallaxHeroPicture({ smoothMouseX, smoothMouseY }) {
  const { scrollY } = useScroll()
  const heroParallaxY = useTransform(scrollY, [0, 800], [0, 140])
  const combinedHeroY = useTransform([heroParallaxY, smoothMouseY], ([pY, mY]) => pY + mY)

  return (
    <motion.picture style={{ y: combinedHeroY, x: smoothMouseX, scale: HERO_BASE_SCALE }}>
      {HERO_SOURCES}
    </motion.picture>
  )
}

export function CinematicHero() {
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

  return (
    <header
      ref={heroRef}
      className={`home-hero${isHeroInView ? '' : ' home-hero--paused'}${ready ? ' home-hero--entered' : ''}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {parallaxEnabled ? (
        <ParallaxHeroPicture smoothMouseX={smoothMouseX} smoothMouseY={smoothMouseY} />
      ) : (
        <StaticHeroPicture />
      )}
      <span className="home-hero__overlay" />
      {/* Deliberately a plain <span>, not a motion.span. This element carries a
          CSS keyframe animation (`home-gold-bloom`, transform + opacity). Having
          Framer Motion also write an inline `y` transform here meant two
          animators on the same property on every scroll frame — and because CSS
          animations outrank inline styles in the cascade, the scroll parallax
          never actually showed up while still paying for a style write each
          frame. The CSS keyframe alone now drives it, and the existing
          `.home-hero--paused` rule suspends it once the hero scrolls away. */}
      <span className="home-hero__gold-bloom" aria-hidden="true" />
      <div className="home-hero__atelier-gallery" aria-hidden="true">
        <picture className="home-hero__atelier-frame home-hero__atelier-frame--skincare">
          <source srcSet="/images/home-categories/skincare.avif" type="image/avif" />
          <source srcSet="/images/home-categories/skincare.webp" type="image/webp" />
          <img src="/images/home-categories/skincare.jpg" alt="" width="700" height="700" loading="eager" decoding="async" />
        </picture>
        <picture className="home-hero__atelier-frame home-hero__atelier-frame--fragrance">
          <source srcSet="/images/home-categories/fragrance.avif" type="image/avif" />
          <source srcSet="/images/home-categories/fragrance.webp" type="image/webp" />
          <img src="/images/home-categories/fragrance.jpg" alt="" width="700" height="700" loading="eager" decoding="async" />
        </picture>
        <p className="home-hero__atelier-note">اختيارات محررة بعناية من روتين الجمال اليومي.</p>
      </div>
      <div className="home-container home-hero__content">
        {/* The h1 is the LCP element, and a text node is only reported as
            painted once it paints — so unlike the body and the CTA it never
            carries an `opacity` key at all. `heroEntrance()` builds all three
            so the ordering and the stagger cannot drift apart, and so the rule
            is assertable. */}
        <motion.h1 {...entrance.heading}>
          إعادة تعريف الأناقة <br />
          <span>الحياة الحلوة.</span>
        </motion.h1>
        <motion.p {...entrance.body}>
          اكتشفي الجمال عالي الأداء المصمم للذوق الرفيع. اختبري مزيجاً من الفن التقليدي والابتكار التجميلي الحديث.
        </motion.p>
        <motion.div className="home-hero__cta" {...entrance.cta}>
          <Link to="/collection">تسوقي المجموعة</Link>
          <Link to="/categories">استكشفي الفئات</Link>
        </motion.div>
      </div>
    </header>
  )
}
