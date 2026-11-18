import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { StaticHeroPicture, ParallaxHeroPicture } from './HeroPictures.jsx'
import { useCinematicHero } from './useCinematicHero.js'

export function CinematicHero() {
  const {
    heroRef,
    isHeroInView,
    ready,
    parallaxEnabled,
    entrance,
    smoothMouseX,
    smoothMouseY,
    handlePointerMove,
    handlePointerLeave,
  } = useCinematicHero()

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
