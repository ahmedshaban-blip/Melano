import { useRef } from 'react'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useRevealGate } from '../../../../shared/utils/revealGate.js'
import { useScrollParallaxEnabled } from '../../../../shared/hooks/useScrollParallaxEnabled.js'

// Same reasoning for the promo banner image. This is NOT 1.18, even though
// 1.18 is what the old scroll-linked transform started at: the old value
// shrank toward 1.0 as the section scrolled, so it was only ever 1.18 at the
// exact moment it lined up with the -40px end of the parallax. A constant has
// to hold for both extremes at once. `.home-promo` is 400px tall with
// `overflow: hidden` and the picture is `position: absolute; inset: 0`, so the
// box is 0..400 and a centre-origin scale of s leaves its top at 200-200s;
// with the +/-40px translate that needs 200s - 40 >= 200, i.e. s >= 1.2. 1.18
// would expose a 4px band at the top and bottom of the banner at the ends of
// the scroll. 1.22 keeps ~4px of headroom past the threshold. This also fixes
// a pre-existing bug: the old transform reached 1.0 at scrollYProgress 1,
// which exposed a 40px band on the 400px banner.
const PROMO_BASE_SCALE = 1.22

const PROMO_SOURCES = (
  <>
    <source srcSet="/images/promo_pink_skincare.avif" type="image/avif" />
    <source srcSet="/images/promo_pink_skincare.webp" type="image/webp" />
    <img src="/images/promo_pink_skincare.webp" alt="إطلالة جمالية فاخرة بروتين مكياج وعناية متكامل" width="1200" height="1200" loading="lazy" decoding="async" sizes="(max-width: 767px) 100vw, 1200px" />
  </>
)

/* Same split as the hero, and this is the expensive one: the target-scoped
   `useScroll` re-measures on every scroll event for as long as the component is
   mounted, and measuring means walking the offsetParent chain and reading
   clientWidth/clientHeight. That is the source of the 427 + 427 layout reads
   counted in one scroll pass, each one forcing a synchronous layout in the same
   frame that Framer had just written styles into. Pinning the output to zero
   left all of that running, so the component is not mounted at all when the
   parallax is off. */
function PromoPicture({ targetRef, parallaxEnabled }) {
  if (!parallaxEnabled) {
    return (
      <motion.picture style={{ scale: PROMO_BASE_SCALE }}>
        {PROMO_SOURCES}
      </motion.picture>
    )
  }
  return <ParallaxPromoPicture targetRef={targetRef} />
}

function ParallaxPromoPicture({ targetRef }) {
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start end', 'end start'],
  })
  const promoImageY = useTransform(scrollYProgress, [0, 1], [-40, 40])

  return (
    <motion.picture style={{ y: promoImageY, scale: PROMO_BASE_SCALE }}>
      {PROMO_SOURCES}
    </motion.picture>
  )
}

export function PromotionBanner() {
  const bannerRef = useRef(null)
  const parallaxEnabled = useScrollParallaxEnabled()

  const isInView = useInView(bannerRef, { once: true, amount: 0.25 })
  const ready = useRevealGate()

  const shouldAnimate = ready && isInView

  return (
    <motion.section
      ref={bannerRef}
      className="home-promo"
      initial={{ opacity: 0, x: -120, scale: 0.97 }}
      animate={shouldAnimate ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: -120, scale: 0.97 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <PromoPicture targetRef={bannerRef} parallaxEnabled={parallaxEnabled} />
      <span />
      <motion.div
        className="home-promo__content"
        initial={{ opacity: 0, x: 120, scale: 0.97 }}
        animate={shouldAnimate ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: 120, scale: 0.97 }}
        transition={{ duration: 0.85, delay: shouldAnimate ? 0.15 : 0, ease: [0.22, 1, 0.36, 1] }}
      >
        <h2>اختيارات ميلانو اليومية</h2>
        <p>اكتشفي منتجات العناية والمكياج والعطور المتوفرة الآن، واختاري ما يناسب روتينك من أحدث إضافات المتجر.</p>
        <Link to="/collection">تسوقي المنتجات المتوفرة</Link>
      </motion.div>
    </motion.section>
  )
}
