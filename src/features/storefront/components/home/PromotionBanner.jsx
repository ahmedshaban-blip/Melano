import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useRevealGate } from '../../../../shared/utils/revealGate.js'
import { useScrollParallaxEnabled } from '../../../../shared/hooks/useScrollParallaxEnabled.js'
import { PromoPicture } from './PromotionBannerPicture.jsx'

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
      initial={{ opacity: 0, x: -120 }}
      animate={shouldAnimate ? { opacity: 1, x: 0 } : { opacity: 0, x: -120 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <PromoPicture targetRef={bannerRef} parallaxEnabled={parallaxEnabled} />
      <span />
      <motion.div
        className="home-promo__content"
        initial={{ opacity: 0, x: 120 }}
        animate={shouldAnimate ? { opacity: 1, x: 0 } : { opacity: 0, x: 120 }}
        transition={{ duration: 0.85, delay: shouldAnimate ? 0.15 : 0, ease: [0.22, 1, 0.36, 1] }}
      >
        <h2>اختيارات ميلانو اليومية</h2>
        <p>اكتشفي منتجات العناية والمكياج والعطور المتوفرة الآن، واختاري ما يناسب روتينك من أحدث إضافات المتجر.</p>
        <Link to="/collection">تسوقي المنتجات المتوفرة</Link>
      </motion.div>
    </motion.section>
  )
}
