# Context Pack: Smooth Mobile Motion (motion-smoothness)

## Executive Architectural Summary
- **Selected Path**: Path B (existing UI — optimize existing animations in place).
- **Stack**: React 19 + Vite 8 + Framer Motion (`framer-motion`) + plain nested CSS.
- **Scope (approved by human)**: Hero entrance + ALL right/left reveal animations, keeping the
  current visual direction ("same look, just smooth").

## Problem Statement (from the user)
On mobile, the hero content (`.home-hero__content`) "junks / drops frames heavily" while it
slides in from the right edge. The whole family of right/left entrance animations drops frames.

## Root Causes Identified (static analysis)
1. **`heroEntrance.js` slides every hero element `x: '100vw'` for 1s.** On mobile the content box
   is nearly full width (left/right = 20px) and carries border + box-shadow + `::before` frame +
   large Arabic heading. A full-viewport-width translate with no pre-promoted compositor layer
   forces a repaint of a very large painted area on most frames.
2. **`.home-hero { contain: paint; overflow: hidden }`** clips the off-screen start, but the clip
   is recomputed while the huge layer moves inward — costly on low-end GPUs.
3. **Editorial override left `transform: translateY(-50%)` and `top:50%`** on `.home-hero__content`
   in the base rule while the ≤900px media query only adds `left/right`, so the box is vertically
   centred by a transform that no longer matches the intended mobile layout — visual jump risk.
4. **Every reveal mixes `opacity` + `transform` + `scale`** (`homeMotion.jsx` ScrollReveal/RevealGrid,
   `PromotionBanner.jsx`, `HomeBrandContact.jsx`). Combining a fading opacity with a scaled,
   translated large subtree repaints and re-rasters on every frame. `scale` is the worst offender
   (new raster scale each frame).
5. **`home-gold-bloom`** (radial-gradient `scale`) keeps running on mobile and competes for GPU
   with the entrance on the same frames.

## Constraints
- Keep the visual direction: same side, similar distance, same feel. No redesign.
- `src/styles/utilities.performance.test.js` REQUIRES that `.home-hero>picture` has no `will-change`.
- `src/features/storefront/pages/HomePage.motion.test.jsx` asserts hero heading has no inline
  opacity and body/cta start at opacity 0; and that `heroEntrance` keeps `HERO_SLIDE_X` behaviour
  under reduced motion (held state).
- Tests must keep passing; no test may be weakened.

## Key Files
- `src/features/storefront/pages/heroEntrance.js`
- `src/features/storefront/components/home/CinematicHero.jsx`
- `src/features/storefront/components/home/homeMotion.jsx`
- `src/features/storefront/components/home/PromotionBanner.jsx`
- `src/features/storefront/components/home/HomeBrandContact.jsx`
- `src/styles/utilities.css` (`.home-hero*` rules)
- `src/styles/editorial-atelier.css` (`.home-hero*` overrides)

## Active Findings & Open Issues
- (populated by performance report)
