# Bug-Fix Log — motion-smoothness (mobile right/left entrance jank)

Agent: `bug-fixer` (spec adapted for React 19 + Vite; Flutter commands ignored, npm/vitest used).
Goal: eliminate dropped frames in the storefront right/left entrance animations, keeping the
same visual direction and feel ("same look, just smooth"). Primary repro: `.home-hero__content`
stuttering while sliding in from the right on a phone.

Strategy: promote the animating element to its own compositor layer only for the duration of the
entrance, shorten the painted travel, and stop mixing `scale` into opacity/translate reveals
(which re-rasters on every frame).

## Changes

### 1. `src/features/storefront/pages/heroEntrance.js`
- `HERO_SLIDE_X`: `'100vw'` → `'32vw'`. The old value translated each hero element a full viewport
  width over 1s; on mobile the content box is nearly full width and carries border + box-shadow +
  `::before` frame + a huge Arabic heading, so almost the entire viewport repainted every frame. A
  shorter glide keeps the "arrives from the right" read while roughly a third of the painted travel.
- **Correction applied after the sub-agent pass**: an intermediate version used
  `min(18rem, 100vw)`, which Framer Motion cannot tween against `0vw` — `min()` is a CSS maths
  function, not a unit. Inspecting the live page showed the heading frozen at its offset. Replaced
  with the plain `32vw` and verified in the browser that the element now settles to
  `transform: none`.
- `HERO_DURATION`: `1` → `0.72`.
- Contract preserved: `heading` still carries NO `opacity` key in either state; `body`/`cta` keep
  `opacity: 0` hidden start; reduced motion still zeroes `duration` and `stagger`; `HERO_SLIDE_X`
  is still the exported held value used in `animate.x`.

### 2. `src/features/storefront/components/home/CinematicHero.jsx`
- **Correction applied after the sub-agent pass**: the sub-agent added a hand-written
  `will-change: transform` promotion gated on `onAnimationComplete` releasing it. That duplicates
  what framer-motion v12 already does (`WillChangeMotionValue`), and its release depends on the
  completion callback firing — which is not guaranteed on a backgrounded tab, so a leak would hold
  a hero-sized compositor layer for the whole session (the exact GPU-memory failure called out at
  `.home-hero>picture`). Removed entirely; Framer now owns the promotion.

### 3. `src/features/storefront/components/home/homeMotion.jsx`
- `ScrollReveal`: removed `scale: 0.97 → 1` from `initial`/`animate`, keeping `opacity` + `x`/`y`
  translate. A scale animation re-rasters the whole translated subtree at a new raster scale every
  frame; translate + opacity alone composites. Added an explanatory comment. `RevealGrid` unchanged
  (it already had no entrance scale); its `whileHover` scale is kept (user-initiated, one element).

### 4. `src/features/storefront/components/home/PromotionBanner.jsx`
- Removed `scale` from the section entrance (`opacity + x: -120`) and the content entrance
  (`opacity + x: 120`). `PROMO_BASE_SCALE` static scale on `<picture>` kept (one-time constant).

### 5. `src/features/storefront/components/home/HomeBrandContact.jsx`
- `BrandsMarquee`: removed `scale: 0.96 → 1` from the entrance (kept `opacity + x: 80`).
- `BeautyConsultation`: removed `scale: 0.97 → 1` from the section entrance (kept `opacity + y: 55`).
  Child heading/paragraph `x: ±60` and the WhatsApp `a` `whileHover`/`whileTap` scale left as-is
  (user-initiated / spec did not ask to change the small button).

### 6. `src/styles/editorial-atelier.css`
- In the `@media (max-width: 900px)` block for `.home-hero__content`, replaced the transform-based
  desktop vertical centering with auto block margins: added `top: 0; bottom: 0; margin-block: auto;
  transform: none;`. Rationale: the base rule centres with `top: 50%; transform: translateY(-50%)`,
  but Framer writes the entrance as an inline `translateX`, and an inline transform replaces the
  stylesheet's `translateY(-50%)` outright — so the box lost its centring and jumped by half its
  height the moment the entrance started. Auto block margins centre an absolutely-positioned
  auto-height box without using transform, so the inline translate no longer clobbers it. Mobile
  layout is otherwise identical. No stylesheet `will-change` added (perf test only scans
  `.home-hero>picture`, but the intent is to avoid permanent promotion anywhere on the hero).

## Tests kept compatible (not weakened)
- `HomePage.motion.test.jsx`:
  - "never fades the hero heading": still true — `heading` has no `opacity` key.
  - "drops the hero entrance delay to zero when reduced motion is requested": still true.
  - "still keeps the hero entrance gated under reduced motion": asserts `held.heading.animate.x`
    `toBe(HERO_SLIDE_X)` — satisfied because `HERO_SLIDE_X` remains the exported held value.
  - "plays the hero entrance once the reveal gate opens": asserts the settled transform does not
    match `translateX(100vw)` — satisfied (rest is `0vw`).
- `utilities.performance.test.js`: no new `will-change` rule introduced; `.home-hero>picture`
  untouched.

## Verification
- `npx vitest run src/features/storefront/pages/HomePage.motion.test.jsx src/styles/utilities.performance.test.js`
  → 2 files, 27 tests passed.
- `npx vitest run` (full suite) → 47 files, 289 tests passed.
- `npx eslint` on all five touched JS/JSX files → 0 problems.

---

# ROUND 2 — hero still janks on a real phone

## The decisive finding: the phone was looking at a stale build
While diagnosing, the inspector browser (same machine, same dev server) was found to be
serving a **completely stale** `utilities.css` / `editorial-atelier.css` — even the round-1
changes were absent — until its service worker was unregistered and the `melano-pwa-v2` cache
was deleted. `src/main.jsx` registered `/sw.js` **unconditionally**, including in dev, and that
worker caches the shell cache-first, so a browser that had installed it kept loading old CSS/JS
while the dev server served the new files. This is the strongest explanation for "the hero is
STILL dropping frames": the phone never received round 1. (The inspector browser also reports
`prefers-reduced-motion: reduce`, so its own measurements had all animations disabled — a second
reason the handset is the only trustworthy observer.)

### Fix
- `src/main.jsx`: register the service worker only when `import.meta.env.PROD`.
- `public/sw.js`: `CACHE_NAME` `melano-pwa-v2` → `melano-pwa-v3` so an already-installed worker
  drops the old cache on activate (`skipWaiting` + `clients.claim` already present).
- One-time action required on any device that already loaded the site: hard reload / clear site
  data (the old worker must be replaced once).

## Real per-frame costs removed (round 2)
| ID | File | Change |
| :--- | :--- | :--- |
| R2-A | `utilities.css` (`h1`, `p`) | Held the `text-shadow` off while the entrance is moving and restored it after settle via `.home-hero--entered` + a 0.95s transition delay. The heading's `--text-heading-shadow-strong` is a **40px blur**; a text shadow is painted into the element's own raster, so it was re-rastered on every frame of the slide. This is the one per-frame raster cost unique to the hero. Reduced-motion restores it immediately (no entry transition). |
| R2-B | `editorial-atelier.css` (≤900px) | The round-1 mobile rule `top:0; bottom:0; margin-block:auto` over-constrained the absolutely-positioned auto-height panel and **stretched it to the full hero height (measured 741px vs a 625px content height)**. Replaced with `position: relative; inset: auto; transform: none; width: 100%; margin-inline`, so the flex parent centres it and it sizes to its content. Removes ~19% of painted (semi-transparent, blended) area per frame. |
| R2-F | `utilities.css` (bloom) | Added `animation-delay: 1s; animation-fill-mode: backwards` so the hero-sized gold-bloom (translate + **opacity**, a full-hero blend) starts after the entrance settles instead of on the same frames. Invisible on a 7s alternate loop. |

## Regression guards added (round 2)
- `src/styles/heroMobileMotion.test.js`: asserts the hero `h1` shadow is `none` at base and only
  restored under `.home-hero--entered`, and that the ≤900px panel rule does not use `bottom: 0`
  (the stretch) and is `position: relative`.

## Verification (round 2)
- `npx vitest run` → 52 files, 305 tests passed.
- `npx eslint` on `src/main.jsx` and the new test → 0 problems.
- Browser after clearing the stale worker: mobile panel computes `position: relative`,
  `height: 625px` (not 741), `transform: none`; the `h1` shadow is restored after settle.
- **NOT MEASURED**: real per-frame timing. The inspector browser runs `prefers-reduced-motion:
  reduce`, which disables the very animations under test, and a backgrounded tab suspends rAF.
  The handset is the only valid observer.

