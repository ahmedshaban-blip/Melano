import { Children, useEffect, useState, useMemo, useRef } from 'react'
import { motion, useInView, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
// Reveal gate: one shared signal for "the route transition has finished, the
// entrance animations may start". It replaces ~20 per-element
// `useState` + `setTimeout` gates, each of which allocated its own timer,
// fired at the same instant, and triggered its own re-render.
import { useRevealGate } from '../../utils/revealGate.js'
import { useScrollParallaxEnabled } from '../../hooks/useScrollParallaxEnabled.js'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js'
import { useDeferredSections } from '../../hooks/useDeferredSections.js'
import { useFrameGate } from '../../hooks/useFrameGate.js'
import { heroEntrance } from './heroEntrance.js'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { useSeo } from '../../hooks/useSeo.js'
import { ProductCard } from '../../components/product/ProductCard.jsx'
import { useAuthInterception } from '../../context/AuthBarrierContext.jsx'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { useCart } from '../../context/CartContext.jsx'
import { addWishlistItem, removeWishlistItem, wishlistProductIds } from '../../services/wishlistService.js'
import { productCardFromRow } from '../../services/productService.js'
import { fetchCustomerServicePhone } from '../../services/cartService.js'
import CopyrightNotice from '../../components/common/CopyrightNotice.jsx'
import {
  fetchActiveProducts,
  readPrimedProducts,
  staleWhileRevalidate,
} from '../../services/homePageCache.js'


const categoryImageMap = {
  'العناية بالبشرة': 'skincare',
  'مكياج': 'makeup',
  'المكياج': 'makeup',
  'عطور': 'fragrance',
  'العطور': 'fragrance',
  'العناية بالشعر': 'hair',
  'مستلزمات الأطفال': 'kids',
  'مستلزمات الاطفال': 'kids',
  'إكسسوارات': 'accessories',
  'الإكسسوارات': 'accessories',
}




const brandNames = [
  'شيجلام',
  'فيكتوريا سيكريت',
  'باث اند بودي',
  'لوريال',
  'شيجلام',
  'فيكتوريا سيكريت',
  'باث اند بودي',
  'لوريال',
  'شيجلام',
  'فيكتوريا سيكريت',
  'باث اند بودي',
  'لوريال',
]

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

// Hover targets are written to the motion values on every render, and these
// were being allocated fresh inside `.map()` callbacks — one new object per
// card per render, which is exactly the identity churn Framer Motion has to
// diff. They are constant; hoist them.
const REVEAL_CARD_HOVER = { y: -6, scale: 1.01 }
const CATEGORY_CARD_HOVER = { y: -8, scale: 1.02 }
const SALE_CARD_HOVER = { y: -8, scale: 1.025 }

// The hero image is a full-viewport raster. A scroll-linked `scale` forces the
// compositor to re-raster it at a new raster scale on every frame of the first
// 800px of scroll, which is what the CPU profile was actually spending its
// time on (43.5% style/layout/paint/raster vs 5.5% JS). A constant scale is
// written to the element once and the layer is rastered once. 1.06 sits
// between the old 1.035 and 1.12 so the hero still reads as a slight zoom.
const HERO_BASE_SCALE = 1.06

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

// `once` defaults to true for every scroll-reveal on this page. With
// `once: false` the observer re-fires on every scroll pass, the element snaps
// back to its hidden state the moment it leaves the viewport, and the whole
// entrance animation replays when it comes back. Measured on the live site, a
// single scroll cycle (down, back to top, down again) replayed 41 entrances
// across 20 of the 25 animated elements — that is the "unsmooth, lagging"
// feel. The reveal still plays once per element; it just stays settled.
function ScrollReveal({ children, className, delay = 0, direction = 'right', once = true }) {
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
      initial={{ opacity: 0, x: initialX, y: initialY, scale: 0.97 }}
      animate={shouldAnimate ? { opacity: 1, x: 0, y: 0, scale: 1 } : { opacity: 0, x: initialX, y: initialY, scale: 0.97 }}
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
function RevealGrid({ children, className, itemClassName, direction = 'right', hoverEffect }) {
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

/* The hero picture is split in two so the scroll subscription only exists on
   the devices that use it.

   `useScroll` keeps one scroll listener alive for the component's lifetime and
   re-measures on every event; the target-scoped form additionally walks the
   offsetParent chain and reads clientWidth/clientHeight. Pinning the parallax
   output to zero does NOT avoid any of that — the measurement still ran on
   every scroll event, it just fed a constant to the transform. Instrumenting
   the live page counted 427 clientWidth and 427 clientHeight reads per scroll
   pass, and `get scrollWidth` alone showed up as 137ms of the CPU profile, each
   read forcing a synchronous layout right after Framer had written a style in
   the same frame.

   So when parallax is off these render as a plain <picture> with no hooks at
   all: no listener, no measurement, no per-frame style write. */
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

/* Branded shimmer placeholder for one deferred section (see
   useDeferredSections). `wrapperClassName` is
   the real section's class so spacing, borders and content-visibility match;
   `height` approximates the section to keep the pop-in small. */
function SectionSkeleton({ wrapperClassName, height }) {
  return (
    <section className={wrapperClassName} aria-hidden="true">
      <div className="home-skeleton" style={{ height }} />
    </section>
  )
}

function CinematicHero() {
  const heroRef = useRef(null)
  const isHeroInView = useInView(heroRef, { amount: 0.1 })
  const parallaxEnabled = useScrollParallaxEnabled()
  const reduceMotion = usePrefersReducedMotion()
  // Gated like every other reveal on this page. The splash is opaque and the
  // outlet is mounted behind it, so an ungated entrance plays out while nobody
  // can see it and finishes before the splash lifts.
  const ready = useRevealGate()
  const entrance = heroEntrance({ ready, reduceMotion })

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
        </motion.div>
      </div>
    </header>
  )
}

function CategoryCards({ categories, isLoading }) {
  return (
    <section className="home-section">
      <div className="home-container">
        <ScrollReveal className="home-section-heading" direction="right">
          <h2>مجموعات مختارة</h2>
          <Link to="/collection">عرض الكل ←</Link>
        </ScrollReveal>
        {isLoading ? (
          <p style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', fontFamily: 'var(--font-body)', fontSize: 'var(--font-size-body-md)' }}>جاري تحميل المجموعات...</p>
        ) : categories.length === 0 ? (
          <div style={{
            display: 'grid',
            placeItems: 'center',
            textAlign: 'center',
            padding: 'var(--space-10) var(--space-6)',
            background: 'linear-gradient(135deg, var(--color-surface-container-low) 0%, var(--color-surface-container) 100%)',
            border: '1px solid rgba(208, 197, 175, 0.2)',
            borderRadius: 'var(--radius-lg)',
            gap: 'var(--space-3)',
            marginBlock: 'var(--space-4)',
          }}>
            <div style={{
              width: '4.5rem',
              height: '4.5rem',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(115,92,0,0.12) 0%, rgba(212,175,55,0.08) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(212,175,55,0.18)',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: 'var(--color-primary)' }}>
                explore
              </span>
            </div>
            <h3 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--font-size-headline-sm)',
              color: 'var(--color-primary)',
              margin: 0,
            }}>
              المجموعات قادمة قريباً
            </h3>
            <p style={{
              maxWidth: '22rem',
              fontSize: 'var(--font-size-body-md)',
              color: 'var(--color-on-surface-variant)',
              lineHeight: 1.7,
              margin: 0,
            }}>
              نجهّز لك تشكيلات مميزة من كل الفئات. ترقبي الإطلاق قريباً.
            </p>
          </div>
        ) : (
          <RevealGrid
            className="home-category-grid"
            itemClassName="home-category-card-wrap"
            direction={(index) => (index % 2 === 0 ? 'right' : 'left')}
            hoverEffect={CATEGORY_CARD_HOVER}
          >
            {categories.map((category) => (
              <Link key={category.id} className="home-category-card" to={`/collection?category=${encodeURIComponent(category.title)}`}>
                <picture>
                  <source srcSet={`/images/home-categories/${category.image}.avif`} type="image/avif" />
                  <source srcSet={`/images/home-categories/${category.image}.webp`} type="image/webp" />
                  <img src={`/images/home-categories/${category.image}.jpg`} alt={category.title} width="700" height="700" loading="lazy" decoding="async" />
                </picture>
                <span className="home-card-shade" />
                <div>
                  <h3>{category.title}</h3>
                  <p>{category.cta}</p>
                </div>
              </Link>
            ))}
          </RevealGrid>
        )}
      </div>
    </section>
  )
}

function ArrivalGrid({
  products,
  isLoading,
  wishlistProductIdSet,
  isLoadingSession,
  cartProductIdSet,
  addingProductId,
  onQuickBuyClick,
  onWishlistClick,
  onAddToCartClick
}) {
  return (
    <section className="home-section home-section--muted">
      <div className="home-container">
        <ScrollReveal className="home-centered-heading" direction="right">
          <p>أحدث الابتكارات</p>
          <h2>وصل حديثاً</h2>
        </ScrollReveal>
        {isLoading ? (
          <p style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', fontFamily: 'var(--font-body)', fontSize: 'var(--font-size-body-md)' }}>جاري تحميل المنتجات...</p>
        ) : products.length === 0 ? (
          <div style={{
            display: 'grid',
            placeItems: 'center',
            textAlign: 'center',
            padding: 'var(--space-10) var(--space-6)',
            background: 'var(--color-surface-container-low)',
            border: '1px dashed rgba(208, 197, 175, 0.35)',
            borderRadius: 'var(--radius-lg)',
            gap: 'var(--space-3)',
            marginBlock: 'var(--space-4)',
          }}>
            <div style={{
              width: '4.5rem',
              height: '4.5rem',
              borderRadius: '50%',
              background: 'rgba(115,92,0,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px dashed rgba(212,175,55,0.3)',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: 'var(--color-primary)' }}>
                new_releases
              </span>
            </div>
            <h3 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--font-size-headline-sm)',
              color: 'var(--color-primary)',
              margin: 0,
            }}>
              لا توجد منتجات جديدة بعد
            </h3>
            <p style={{
              maxWidth: '22rem',
              fontSize: 'var(--font-size-body-md)',
              color: 'var(--color-on-surface-variant)',
              lineHeight: 1.7,
              margin: 0,
            }}>
              نعمل على إضافة أحدث المنتجات إلى المتجر. تابعنا لتعرف أول بأول بالمنتجات الجديدة.
            </p>
          </div>
        ) : (
          <RevealGrid className="home-arrivals-grid" direction="right">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistProductIdSet.has(product.id)}
                isWishlistDisabled={isLoadingSession}
                isInCart={cartProductIdSet.has(product.id)}
                isAddingToCart={addingProductId === product.id}
                onQuickBuyClick={onQuickBuyClick}
                onWishlistClick={onWishlistClick}
                onAddToCartClick={onAddToCartClick}
              />
            ))}
          </RevealGrid>
        )}
      </div>
    </section>
  )
}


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

function PromotionBanner() {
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

function SaleGrid({
  products,
  isLoading,
  wishlistProductIdSet,
  isLoadingSession,
  cartProductIdSet,
  addingProductId,
  onQuickBuyClick,
  onWishlistClick,
  onAddToCartClick
}) {
  return (
    <section className="home-section">
      <div className="home-container">
        <ScrollReveal className="home-section-heading" direction="left">
          <h2>عروض الموسم</h2>
          <Link to="/offers">تسوقي كل التخفيضات</Link>
        </ScrollReveal>
        {isLoading ? (
          <p style={{ textAlign: 'center', color: 'var(--color-on-surface-variant)', fontFamily: 'var(--font-body)', fontSize: 'var(--font-size-body-md)' }}>جاري تحميل العروض...</p>
        ) : products.length === 0 ? (
          <div style={{
            display: 'grid',
            placeItems: 'center',
            textAlign: 'center',
            padding: 'var(--space-10) var(--space-6)',
            background: 'linear-gradient(135deg, var(--color-surface-container-low) 0%, var(--color-surface-container) 100%)',
            border: '1px solid rgba(208, 197, 175, 0.2)',
            borderRadius: 'var(--radius-lg)',
            gap: 'var(--space-3)',
            marginBlock: 'var(--space-4)',
          }}>
            <div style={{
              width: '4.5rem',
              height: '4.5rem',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(115,92,0,0.12) 0%, rgba(212,175,55,0.08) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(212,175,55,0.18)',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: 'var(--color-primary)' }}>
                local_offer
              </span>
            </div>
            <h3 style={{
              fontFamily: 'var(--font-heading)',
              fontSize: 'var(--font-size-headline-sm)',
              color: 'var(--color-primary)',
              margin: 0,
            }}>
              عروض الموسم قادمة قريباً
            </h3>
            <p style={{
              maxWidth: '22rem',
              fontSize: 'var(--font-size-body-md)',
              color: 'var(--color-on-surface-variant)',
              lineHeight: 1.7,
              margin: 0,
            }}>
              نعمل على تحضير أفضل العروض الموسمية والتخفيضات الحصرية. ترقب المفاجآت قريباً.
            </p>
            <a
              href="/collection"
              className="button button--primary"
              style={{ marginTop: 'var(--space-1)', textDecoration: 'none' }}
            >
              تصفحي المجموعة الكاملة
            </a>
          </div>
        ) : (
          <RevealGrid className="home-sale-grid" direction="left" hoverEffect={SALE_CARD_HOVER}>
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistProductIdSet.has(product.id)}
                isWishlistDisabled={isLoadingSession}
                isInCart={cartProductIdSet.has(product.id)}
                isAddingToCart={addingProductId === product.id}
                onQuickBuyClick={onQuickBuyClick}
                onWishlistClick={onWishlistClick}
                onAddToCartClick={onAddToCartClick}
              />
            ))}
          </RevealGrid>
        )}
      </div>
    </section>
  )
}

function BrandsMarquee() {
  const marqueeRef = useRef(null)
  // Two observers, deliberately. `isMarqueeInView` must keep tracking live
  // visibility because it gates the requestAnimationFrame loop below — that loop
  // has to start and stop with the viewport. `hasEntered` is the entrance
  // animation, which should play once and stay settled rather than replaying
  // every time the section re-enters the viewport. The `once: true` observer
  // disconnects itself after firing, so the steady-state cost is one observer.
  const isMarqueeInView = useInView(marqueeRef, { amount: 0.1 })
  const hasEntered = useInView(marqueeRef, { once: true, amount: 0.1 })

  /* The marquee is a CSS keyframe animation now, driven by a class this
     component toggles from visibility. The old loop wrote
     `track.style.transform` on every frame (33 inline writes per scroll pass in
     the trace) and relied on a permanent `will-change: transform` layer - the
     only one left on the page, against this stylesheet's own rule at the hero
     picture. A translate keyframe is composited without either. */

  return (
    <motion.section
      ref={marqueeRef}
      className={`home-brands${isMarqueeInView ? ' home-brands--in-view' : ''}`}
      aria-label="العلامات التجارية"
      initial={{ opacity: 0, x: 80, scale: 0.96 }}
      animate={hasEntered ? { opacity: 1, x: 0, scale: 1 } : undefined}
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
    >
      <div>
        {[...brandNames, ...brandNames].map((brandName, index) => (
          <span key={`${brandName}-${index}`}>{brandName}</span>
        ))}
      </div>
    </motion.section>
  )
}

function getWhatsAppPhone(rawPhone) {
  const cleaned = (rawPhone || '').replace(/\s+/g, '')
  if (cleaned.startsWith('0')) {
    return '2' + cleaned
  }
  return cleaned
}

function BeautyConsultation({ customerPhone }) {
  const sectionRef = useRef(null)
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 })
  const ready = useRevealGate()

  const shouldAnimate = ready && isInView

  return (
    <motion.section
      ref={sectionRef}
      className="home-newsletter"
      initial={{ opacity: 0, y: 55, scale: 0.97 }}
      animate={shouldAnimate ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 55, scale: 0.97 }}
      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
    >
      <div style={{ position: 'relative', zIndex: 2 }}>
        <motion.h2
          initial={{ opacity: 0, x: 60 }}
          animate={shouldAnimate ? { opacity: 1, x: 0 } : { opacity: 0, x: 60 }}
          transition={{ duration: 0.65, delay: shouldAnimate ? 0.1 : 0, ease: [0.16, 1, 0.3, 1] }}
        >
          استشارة جمالية مخصصة
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, x: -60 }}
          animate={shouldAnimate ? { opacity: 1, x: 0 } : { opacity: 0, x: -60 }}
          transition={{ duration: 0.65, delay: shouldAnimate ? 0.2 : 0, ease: [0.16, 1, 0.3, 1] }}
        >
          هل تحتاجين لمساعدة في اختيار المنتجات المناسبة لنوع بشرتك؟ تواصلي معنا فوراً للحصول على استشارة فورية ومجانية.
        </motion.p>
        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center' }}>
          <motion.a
            href={`https://wa.me/${getWhatsAppPhone(customerPhone)}`}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, scale: 0.88 }}
            animate={shouldAnimate ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.88 }}
            whileHover={{ scale: 1.05, boxShadow: '0 12px 30px rgba(115, 92, 0, 0.4)' }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.6, delay: shouldAnimate ? 0.3 : 0 }}
            style={{
              padding: '1rem 2.5rem',
              border: '1px solid var(--color-primary, #735c00)',
              color: '#ffffff',
              background: 'var(--color-primary, #735c00)',
              fontSize: 'var(--font-size-label-md)',
              fontWeight: '700',
              letterSpacing: '0.12em',
              textDecoration: 'none',
              transition: 'background-color 180ms ease, border-color 180ms ease',
              display: 'inline-block'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = '#c55f98'}
            onMouseOut={(e) => e.currentTarget.style.background = 'var(--color-primary, #d279af)'}
          >
            اطلب الاستشارة الآن عبر واتساب
          </motion.a>
        </div>
      </div>
    </motion.section>
  )
}

function HomeFooter({ customerPhone }) {
  return (
    <footer className="home-footer">
      <div className="home-footer__grid">
        <section>
          <h2>MELANO</h2>
          <p>نرتقي بالجمال والفخامة الحديثة.</p>
          <div className="home-socials">
            <a href="https://www.instagram.com/milanoaccessories1?igsh=cHYycWxjZWZ30Xpy" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-instagram"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
            </a>
            <a href="https://www.facebook.com/share/1CrKpjG7uF/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-facebook"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
            </a>
          </div>
        </section>
        <section>
          <h3>تسوق</h3>
          <Link to="/collection">العناية بالبشرة</Link>
          <Link to="/collection">المكياج</Link>
          <Link to="/collection">العطور</Link>
          <Link to="/collection">العناية بالجسم</Link>
        </section>
        <section>
          <h3>المساعدة</h3>
          <a href={`https://wa.me/${getWhatsAppPhone(customerPhone)}`} target="_blank" rel="noopener noreferrer">خدمة العملاء</a>
          <Link to="/terms">شروط الخدمة</Link>
          <Link to="/privacy-policy">سياسة الخصوصية</Link>
        </section>
        <section>
          <h3>اتصل بنا</h3>
          <p>المنيا - مركز مغاغة</p>
          <p>شارع معمل الشمس المتفرع من شارع الجمهورية او السلام بجوار المدرسة الانجيلية</p>
          {/* <p>contact@melanocosmetics.com</p> */}
          <p dir="ltr" style={{ textAlign: 'right' }}>{customerPhone}</p>
        </section>
      </div>
      <CopyrightNotice className="home-footer__copyright" />
    </footer>
  )
}

export default function HomePage() {
  useSeo({
    title: 'الرئيسية',
    description: 'اكتشفي الجمال عالي الأداء المصمم للذوق الرفيع. متجر ميلانو يوفر لكِ أحدث مستحضرات التجميل والعناية الفاخرة والعطور الساحرة.',
    canonicalUrl: 'https://melano.store/',
  })

  /* Seeded from the request main.jsx already started, so when the response is
     cached or fast the grids are correct on the first render instead of arriving
     as a state update mid-entrance (measured: removing that update moved the worst
     frame of the load by 570ms). */
  const [products, setProducts] = useState(() => readPrimedProducts() ?? [])
  const [isLoading, setIsLoading] = useState(true)
  const [homeErrorMessage, setHomeErrorMessage] = useState('')
  const [customerPhone, setCustomerPhone] = useState('01013857887')
  const [wishlistProductIdSet, setWishlistProductIdSet] = useState(() => new Set())
  const [wishlistMessage, setWishlistMessage] = useState('')

  const navigate = useNavigate()
  const { isLoadingSession, user } = useAuthSession()
  const { addItem, removeItem, cartItems, addingProductId } = useCart()
  const { handleAction } = useAuthInterception()
  // `StorefrontLayout` already resets scroll on every pathname change, for
  // every storefront page. Repeating it here ran a second forced layout in the
  // same commit, on the one page that then has a full-viewport hero to lay out.

  const cartProductIdSet = useMemo(() => new Set(cartItems.map((item) => item.product.id)), [cartItems])

  useEffect(() => {
    let isMounted = true

    staleWhileRevalidate({
      key: 'melano:home:customer-service-phone',
      fetcher: fetchCustomerServicePhone,
      onUpdate: (phone) => {
        if (isMounted) setCustomerPhone(phone)
      },
    })
      .catch((err) => console.error('Failed to load phone number:', err))

    staleWhileRevalidate({
      key: 'melano:home:active-products',
      fetcher: fetchActiveProducts,
      onUpdate: (activeProducts) => {
        if (isMounted) setProducts(activeProducts)
      },
    })
      .catch((err) => {
        if (isMounted) setHomeErrorMessage(err.message || 'تعذر تحميل المنتجات.')
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  useEffect(() => {
    let isMounted = true

    async function loadWishlistItems() {
      if (!user) {
        setWishlistProductIdSet(new Set())
        return
      }

      try {
        const productIds = await wishlistProductIds(user.id)
        if (isMounted) {
          setWishlistProductIdSet(new Set(productIds))
        }
      } catch (err) {
        console.error('Failed to load wishlist items:', err)
      }
    }

    loadWishlistItems()

    return () => {
      isMounted = false
    }
  }, [user])

  useEffect(() => {
    if (wishlistMessage) {
      const timer = setTimeout(() => {
        setWishlistMessage('')
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [wishlistMessage])

  const handleWishlistClick = (product) => {
    setWishlistMessage('')
    handleAction('ADD_TO_WISHLIST', product, async () => {
      const isWishlisted = wishlistProductIdSet.has(product.id)
      if (isWishlisted) {
        try {
          await removeWishlistItem({ productId: product.id, userId: user.id })
          setWishlistProductIdSet((currentIds) => {
            const next = new Set(currentIds)
            next.delete(product.id)
            return next
          })
          setWishlistMessage('تم حذف المنتج من المفضلة.')
        } catch (err) {
          console.error(err)
          setWishlistMessage('تعذر إزالة المنتج من المفضلة.')
        }
      } else {
        try {
          await addWishlistItem({ productId: product.id, userId: user.id })
          setWishlistProductIdSet((currentIds) => new Set(currentIds).add(product.id))
          setWishlistMessage('تمت إضافة المنتج إلى المفضلة.')
        } catch (err) {
          console.error(err)
          setWishlistMessage('تعذر إضافة المنتج إلى المفضلة.')
        }
      }
    })
  }

  const handleQuickBuyClick = (product) => {
    handleAction('QUICK_BUY', product, () => {
      navigate(`/checkout/payment?quick_buy=${product.id}`)
    })
  }

  const handleAddToCartClick = (product) => {
    setWishlistMessage('')
    handleAction('ADD_TO_CART', product, async () => {
      const existingItem = cartItems.find((item) => item.product.id === product.id)
      if (existingItem) {
        try {
          await removeItem(existingItem.id)
          setWishlistMessage('تمت إزالة المنتج من حقيبة التسوق.')
        } catch (err) {
          console.error(err)
          setWishlistMessage('تعذر إزالة المنتج من حقيبة التسوق.')
        }
      } else {
        try {
          await addItem(product)
          setWishlistMessage('تمت إضافة المنتج إلى حقيبة التسوق.')
        } catch (err) {
          console.error(err)
          setWishlistMessage('تعذر إضافة المنتج إلى حقيبة التسوق.')
        }
      }
    })
  }

  /* Derived from `products` alone, so this recomputes when the product rows
     change and never when cart, wishlist or hover state does. It used to run on
     every render: `productCardFromRow` formats currency per card, and the
     measured profile had formatCurrency at 155ms of self time in one load. */
  const { dynamicArrivals, dynamicSaleItems, dynamicCategories } = useMemo(() => {
    // Process arrivals (newest 4 products)
    const dynamicArrivals = products.slice(0, 4).map(productCardFromRow)

    // Process sale items (products with original_price > price, max 4)
    const dynamicSaleItems = products
      .filter((p) => p.original_price && Number(p.original_price) > Number(p.price))
      .slice(0, 4)
      .map(productCardFromRow)

    // Extract unique categories from products
    const uniqueCategories = [...new Set(products.map((p) => p.category))].filter(Boolean)

    const dynamicCategories = uniqueCategories.map((catName) => {
      const image = categoryImageMap[catName] || 'skincare'
      let cta = 'اكتشفي المجموعة'
      if (catName.includes('بشرة') || catName.includes('البشرة')) {
        cta = 'اكتشفي الروتين'
      } else if (catName.includes('مكياج') || catName.includes('المكياج')) {
        cta = 'اكتشفي الفن'
      } else if (catName.includes('عطور') || catName.includes('العطور')) {
        cta = 'استشعري الأناقة'
      } else if (catName.includes('شعر') || catName.includes('الشعر')) {
        cta = 'تألقي بجمال شعرك'
      }

      return {
        id: catName,
        title: catName,
        cta,
        image,
      }
    })
    return { dynamicArrivals, dynamicSaleItems, dynamicCategories }
  }, [products])

  // Below-fold sections wait for the entrance to settle (see
  // useDeferredSections); skeletons reserve their space meanwhile.
  const sectionsReady = useDeferredSections()

  return (
    <StorefrontLayout>
      <div className="home-page" dir="rtl">
        <CinematicHero />
        {homeErrorMessage ? (
          <p className="home-container text-on-surface-variant font-body-md">{homeErrorMessage}</p>
        ) : null}
        {sectionsReady ? (
          <CategoryCards categories={dynamicCategories} isLoading={isLoading} />
        ) : (
          <SectionSkeleton wrapperClassName="home-section" height="34rem" />
        )}
        {sectionsReady ? (
          <ArrivalGrid
            products={dynamicArrivals}
            isLoading={isLoading}
            wishlistProductIdSet={wishlistProductIdSet}
            isLoadingSession={isLoadingSession}
            cartProductIdSet={cartProductIdSet}
            addingProductId={addingProductId}
            onQuickBuyClick={handleQuickBuyClick}
            onWishlistClick={handleWishlistClick}
            onAddToCartClick={handleAddToCartClick}
          />
        ) : (
          <SectionSkeleton wrapperClassName="home-section home-section--muted" height="38rem" />
        )}
        {sectionsReady ? (
          <PromotionBanner />
        ) : (
          <SectionSkeleton wrapperClassName="home-promo" height="100%" />
        )}
        {sectionsReady ? (
          <SaleGrid
            products={dynamicSaleItems}
            isLoading={isLoading}
            wishlistProductIdSet={wishlistProductIdSet}
            isLoadingSession={isLoadingSession}
            cartProductIdSet={cartProductIdSet}
            addingProductId={addingProductId}
            onQuickBuyClick={handleQuickBuyClick}
            onWishlistClick={handleWishlistClick}
            onAddToCartClick={handleAddToCartClick}
          />
        ) : (
          <SectionSkeleton wrapperClassName="home-section" height="38rem" />
        )}
        {sectionsReady ? (
          <BrandsMarquee />
        ) : (
          <SectionSkeleton wrapperClassName="home-brands" height="6rem" />
        )}
        {sectionsReady ? (
          <BeautyConsultation customerPhone={customerPhone} />
        ) : (
          <SectionSkeleton wrapperClassName="home-newsletter" height="20rem" />
        )}
        {sectionsReady ? (
          <HomeFooter customerPhone={customerPhone} />
        ) : (
          <SectionSkeleton wrapperClassName="home-footer" height="22rem" />
        )}
      </div>
      {wishlistMessage && (
        <div className={`melano-toast${wishlistMessage.includes('تعذر') || wishlistMessage.includes('خطأ') ? ' melano-toast--error' : ''}`} role="alert">
          <span className="material-symbols-outlined melano-toast__icon">
            {wishlistMessage.includes('تعذر') || wishlistMessage.includes('خطأ') ? 'error' : 'check_circle'}
          </span>
          <span className="melano-toast__text">{wishlistMessage}</span>
        </div>
      )}
    </StorefrontLayout>
  )
}
