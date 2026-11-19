# Lessons — Melano (cross-agent)

Curated, verified Error-Fix Records mined from `.agents/workspace/**`, `docs/**`, and git history.
Read alongside `activeContext.md`. Every entry is observed in this repo, not inferred.

Format: S / RC / F / P = Symptom / Root cause / Fix / Prevention rule.

---

## L1 — React Compiler + library-owned render scheduling
- **S**: `/collection` renders 0 rows; `virtual-product-grid` spacer is sized (4080px) but no row/card/image mounts. No console errors. Home page images fine.
- **RC**: React Compiler auto-memoized the component wrapping `useWindowVirtualizer` (TanStack Virtual). Under memoization it stopped re-rendering when the virtualizer reported a new range, so `getVirtualItems()` kept its empty first result.
- **F**: Add `'use no memo'` to `VirtualizedProductGrid.jsx` and `SearchInsightsVirtualTable.jsx`.
- **P**: Any component wrapping a library that owns its own render scheduling must carry `'use no memo'` while React Compiler is on. Do not remove that directive during cleanup.

## L2 — Mocking the library hides its bug
- **S**: The virtualizer bug shipped unnoticed although tests existed.
- **RC**: The sibling test mocked the virtualizer, so the compiler/measure lifecycle was never exercised.
- **F**: Added `VirtualizedProductGrid.realVirtualizer.test.jsx` using the real `useWindowVirtualizer`.
- **P**: At least one test per scheduling-sensitive integration must render the **real** library instance, not a mock.

## L3 — Stale service worker made edits invisible
- **S**: Round-1 fixes "did nothing" on a real phone while the dev server served new files.
- **RC**: `src/main.jsx` registered `/sw.js` unconditionally, including dev. The cache-first worker kept serving old CSS/JS.
- **F**: Register only under `import.meta.env.PROD`; bump `CACHE_NAME` (`melano-pwa-v2` → `v3`) so an installed worker drops the old cache.
- **P**: Never register the service worker outside production; bump `CACHE_NAME` whenever the caching strategy changes.

## L4 — CSS maths function as a motion tween endpoint
- **S**: Hero heading froze at its offset; the entrance never played.
- **RC**: `x: min(18rem, 100vw) → 0vw` — `min()` is a CSS maths function, not a unit Framer Motion can tween.
- **F**: Replaced with a plain `32vw`.
- **P**: Never use `min()/max()/clamp()` as a Framer Motion `x`/`y` endpoint; use a plain length. Regression guard asserts `HERO_SLIDE_X` is plain numeric.

## L5 — Over-constraining an absolutely-positioned auto-height box
- **S**: Mobile hero panel measured 741px (full hero height) instead of its 625px content height; ~19% extra blended area per frame.
- **RC**: `top: 0; bottom: 0; margin-block: auto` over-constrains an auto-height absolute box, so it stretches.
- **F**: `position: relative` on mobile; let the flex parent centre it; size to content.
- **P**: Centre auto-height boxes with flex/auto-margins, not `top`+`bottom`; never centre with a transform a motion library will clobber.

## L6 — Hand-rolled `will-change` with Framer Motion v12
- **S**: An attempted manual `will-change: transform` promotion would hold a hero-sized compositor layer on a backgrounded tab.
- **RC**: It duplicated Framer v12's `WillChangeMotionValue`, and its release depended on `onAnimationComplete`, which does not fire on a backgrounded tab.
- **F**: Removed it entirely; Framer owns promotion/release.
- **P**: Do not hand-roll `will-change` when Framer Motion is animating the element.

## L7 — `content-visibility: auto` silently defers images (Chrome only)
- **S**: Product images slow to appear **only in Chrome on the phone**; other mobile browsers fine.
- **RC**: `content-visibility: auto` on `.home-section` / `.home-promo` skips layout+paint for off-screen subtrees and holds back their `<img>` requests. Chrome 85+ applies it; Safari<18 / Firefox<125 ignore it.
- **F**: Removed it from the two image-bearing sections, keeping `contain: layout paint style`.
- **P**: Never put `content-visibility: auto` on a section that contains images.

## L8 — Image proxy rejects real sources
- **S**: ~13% of live catalogue images fell back to full-size originals; 300ms+ wasted, up to 6× bytes.
- **RC**: `wsrv.nl` returns 400/404 for some hosts (e.g. Photon `i0.wp.com`, `taypharmacies.com`); no `preconnect`; `sizes` did not match the real column count; `await image.decode()` gated the fade.
- **F**: Unwrap Photon hosts to their real origin before proxying; add `<link rel="preconnect" href="https://wsrv.nl" crossorigin>`; fix `sizes`; reveal on `load` not `decode()`; first row `eager` + `fetchPriority="high"`.
- **P**: Current truth: the wsrv URL carries **no** `&default=` (added in round 4, removed in round 5b — it forced a slow full-size proxy for unreachable sources). `OptimizedImage` owns the `optimized → raw → placeholder` fallback.

## L9 — Motion/perf cannot be measured in the agent browser
- **S**: Multiple rounds could not produce frame timing.
- **RC**: The in-app inspector tab is backgrounded (rAF suspended) and reports `prefers-reduced-motion: reduce`, disabling the animations under test.
- **F**: Report "NOT MEASURED" honestly; use `public/image-benchmark.html` on the physical phone for FPS/bytes.
- **P**: Treat the physical device as the only valid observer for motion/perf work; never present static reasoning as measured timing.

## L10 — Stale measurement artifacts
- **S**: `perf-lab/out/image-lab.json` reported `withSrcset: 0`, contradicting current code.
- **RC**: It predates `imageSrcSet.js` / the current `OptimizedImage`.
- **F**: Flagged stale; must be re-run before use.
- **P**: Check an artifact's timestamp against the code it measures before trusting it.

## L11 — Virtualized row column count must match the CSS
- **S**: On a 390px phone the collection row rendered four ~165px cards, half of every row a skeleton placeholder, and the lab flagged those cards as 0.5× undersized.
- **RC**: `.collection-grid` is only the virtualizer's height spacer; the real columns live on `.virtual-product-row`. Its `grid-template-columns: repeat(4, …)` was never overridden, while `useResponsiveGridColumns()` returned `MOBILE_COLUMNS = 2` and sliced products into rows of two. The intended two-up rule sat in `part-93-collection-grid.css` on the wrong selector and at the wrong breakpoint (560px vs the hook's 640px).
- **F**: Added a real `@media (max-width: 640px)` two-column rule on `.virtual-product-row` (extracted to `part-04b-virtual-product-row.css` to stay inside 80 lines) and aligned the hook comment.
- **P**: The rendered column count and the virtualizer's `columnCount` must come from the same breakpoints — change one, change the other, and verify with a computed `grid-template-columns` check, not by eye.
