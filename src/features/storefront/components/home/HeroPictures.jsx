import { motion, useScroll, useTransform } from 'framer-motion'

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

export { StaticHeroPicture, ParallaxHeroPicture }
