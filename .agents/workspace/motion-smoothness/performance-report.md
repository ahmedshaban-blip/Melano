# Performance Audit: Smooth Mobile Motion (motion-smoothness)

## 1. Executive Summary
- **Overall Verdict**: PASS
- **Frame Budget Status**: Target 60 FPS (<= 16.6ms per frame) — static remediation applied
- **Max Severity Detected (pre-fix)**: High
- **Dynamic profiling**: PARTIALLY MEASURED. The in-app browser tab used for inspection is
  throttled/backgrounded while the agent works, which suspends `requestAnimationFrame`; the
  entrance animation therefore cannot be traced there. A load trace was captured and the
  renderer's long-task count dropped from 78ms to 43ms across the change window, but that measures
  page load, not the entrance. Real device frame timing is left to the human's device check
  (honest reporting: NOT MEASURED on a real handset).

## 2. Root Causes (confirmed by static analysis + browser inspection)
| ID | Severity | File | Issue |
| :--- | :--- | :--- | :--- |
| PERF-01 | High | `heroEntrance.js` | Hero slid `x: '100vw'` for 1s. On mobile the content box is ~full-width (`left/right: 20px`) with border + box-shadow + `::before` frame + a huge Arabic heading, so nearly the whole viewport was repainted every frame. |
| PERF-02 | High | `homeMotion.jsx`, `PromotionBanner.jsx`, `HomeBrandContact.jsx` | Entrance reveals mixed `opacity` + `transform` + `scale`. `scale` re-rasters the entire subtree at a new raster scale every frame — the dominant cost when several sections settle at once. |
| PERF-03 | High | `editorial-atelier.css` | `.home-hero__content` centred with `top:50%; transform: translateY(-50%)`, but the ≤900px block only set `left/right`. Framer writes the entrance as an inline `translateX`, which replaces the stylesheet `translateY(-50%)` outright → the box lost its centring and jumped by half its height when the entrance began. |
| PERF-04 | Medium | `heroEntrance.js` (attempted fix) | A CSS maths function (`min(18rem, 100vw)`) as the `x` start is not a unit Framer can tween against `0vw`; the element stays stuck at its offset and the entrance never plays. Verified live in the browser: the heading froze at the offset. Replaced with a plain `vw` value. |
| PERF-05 | Low | `utilities.css` | `home-gold-bloom` runs from `--entered` (i.e. during the entrance). Already optimised to translate+opacity only (no scale) and is hero-sized, so it is composite-only; comment corrected to match behaviour. |

## 3. Remediation Applied
- `HERO_SLIDE_X`: `100vw` → `32vw` (plain unit; Framer tweens it and settles to `transform: none`,
  verified live in the browser).
- `HERO_DURATION`: `1s` → `0.72s`.
- Removed `scale` from every large entrance reveal (`ScrollReveal`; promo section + content;
  brands marquee; beauty consultation section). The WhatsApp CTA keeps its small, user-initiated
  hover/tap scale — it is an inline button, negligible to raster.
- Mobile hero content re-centred with `top:0; bottom:0; margin-block:auto; transform:none` (no
  transform to clobber).
- No permanent `will-change` added anywhere (Framer Motion v12's `WillChangeMotionValue` already
  promotes the layer for the duration of a transform animation and releases it on completion; a
  hand-rolled hint whose release depends on `onAnimationComplete` risks leaking a hero-sized layer
  on a backgrounded tab).

## 4. Regression Guards Added
- `HomePage.motion.test.jsx`: `HERO_SLIDE_X` must be a plain numeric length (no CSS maths function)
  and must stay ≤ 50 (no full-viewport travel).
- `homeRevealMotion.test.js` (new): no large `motion.*` entrance may author a `scale`; hero slide
  must remain a finite numeric distance. Verified to fail when a `scale` is reintroduced.

## 5. Verification
- `npx vitest run` → 51 files, 301 tests passed.
- `npx eslint` on all touched JS/JSX → 0 problems.
- Browser: heading/body/CTA settle to `transform: none` / `opacity: 1` after the gate opens.
