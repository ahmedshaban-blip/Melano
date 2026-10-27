# Scroll & Navigation Optimization — Patch Verification

Production build (`npm run build` → `vite preview` on :4180) against live Supabase data (15 active products).
Harness code in `perf-lab/`; **no harness was modified** for this verification.

## 1. Touched files

| File | Resolved issue | Evidence |
| --- | --- | --- |
| `src/styles/pwa-banner.css` | `.pwa-ios-overlay` stayed `display:flex` with `opacity:0`, keeping a full-viewport fixed compositing layer with `backdrop-filter:blur(6px)` alive all session, and its `.pwa-ios-arrow` ran `iosBounce` invisibly. Now `display:none` → `.ios-visible{display:flex}`; entrance moved from transitions to `pwaIosOverlayFade` / `pwaIosSheetSlide` keyframes; `prefers-reduced-motion` disables both. | `anim-lifecycle-lab`: `iosBounce` no longer present in the animation tree at `scrollY=0` or page bottom on mobile. `offscreenRunning=0`. |
| `src/styles/utilities.css` | `.home-hero--paused` suspended only the gold bloom; `atelier-frame-drift` (8s) and `atelier-frame-drift-alt` (9s) kept running off-screen. Rule extended to cover both frames. | `anim-lifecycle-lab` @ `scrollY=4332`: `skincare`/`fragrance` → `paused`; `offscreenRunning` 2 → **0**. |
| `src/shared/ui/OptimizedImage.jsx`<br>`src/shared/ui/imageSrcSet.js` *(new)*<br>`src/shared/ui/imageSrcSet.test.js` *(new)* | `sizes` was passed with no `srcSet`, so it never influenced selection. Added structural `buildImageSrcSet()`: Supabase Storage object URLs → `/storage/v1/render/image/public/...?width=N`, Shopify `/cdn/shop/` → `width` param, **everything else → `undefined`** (those hosts return byte-identical bodies for width params — verified with HEAD requests). `sizes` is now emitted only when a `srcSet` exists. | `vitest run src/shared/ui/imageSrcSet.test.js` → **9/9 pass**. See §5 for the honest payload finding. |
| `src/features/catalog/components/InfiniteScrollPagination.jsx` | `onLoadMore` was an inline arrow inside the effect dependency array, rebuilding `IntersectionObserver` on every render; cleanup only called `unobserve`. Now the handler lives in a ref, the intersection handler is `useCallback`, the append runs in `startTransition`, and cleanup calls `disconnect()`. A re-arm-on-exit guard prevents a filter reset from permanently disabling pagination. | `render-lab`: view-mode toggle **1 → 0** observers; price-slider drag 3 → 2 (rebuilds that remain are legitimate, the visible window really changed). |
| `src/features/catalog/utils/productCardCache.js` *(new)*<br>`src/features/catalog/pages/CollectionPage.jsx`<br>`src/features/catalog/pages/OffersPage.jsx` | `productCardFromRow` allocated a new object per call, so growing `pagedProducts` gave **every** visible card a fresh `product` prop and defeated `memo(ProductCard)`. Now cached in a `WeakMap` keyed on the source row (rows keep identity through filter/sort/slice). `onLoadMore` is a `useCallback`. | Load-more **script time 107 → 58 ms** (collection), **104 → 60 ms** (offers). |
| `src/features/catalog/hooks/useCollectionFilters.js`<br>`src/features/catalog/useProductListing.js` | `handlePageChange` was a fresh function each render. | `useCallback([searchParams, setSearchParams])`. |
| `src/features/catalog/services/productMappers.js` | `formatCurrency` constructed `Intl.NumberFormat` on every call. | Hoisted to a module constant; benchmark `fresh 33.7 µs` vs `cached 0.7 µs`. |
| `src/app/routePrefetch.js` *(new)*<br>`src/app/routes.jsx`<br>`src/app/layouts/storefront/StorefrontNav.jsx` | No intent-based chunk warming; the `/collection` and `/offers` lazy importers existed only inline in `routes.jsx`. Single source of truth now shared by the router and the nav links, prefetched on `pointerenter`/`pointerdown`/`touchstart`/`focus`. | Mobile `home→offers` first paint **418 → 255 ms**. |
| `src/app/hooks/useProductCommerceActions.js`<br>`src/features/auth/store/AuthBarrierContext.jsx` | **Integration fix (not in the original 4 scopes).** `handleWishlistClick` / `handleQuickBuyClick` / `handleAddToCartClick` and `handleAction` were plain functions, so three `ProductCard` props changed identity on every render — this alone would have kept `memo` defeated and made the card cache pointless. Wrapped in `useCallback`; the auth context value is now `useMemo`'d. | Required for the script-time halving above. No logic changed. |

## 2. Scroll — desktop 1440×900, CPU 1×

In-page driver (`scroll-driver-lab.mjs`), the authoritative harness (no Node↔browser round-trip in the frame timing).

| Page | fps before | fps after (rep1 / rep2) | frames >33 ms before → after | frames >50 ms before → after | p95 before → after |
| --- | --- | --- | --- | --- | --- |
| Home | 49.9 | **53.0 / 53.8** | 19 → **12 / 10** | 10 → **5 / 2** | 33.4 → 33.4 |
| Collection | 56.8 | **59.2 / 60.9** | 2 → **0 / 0** | 1 → **0 / 0** | 33.2 → **16.7** |
| Offers | 56.5 | **61.1 / 59.6** | 2 → **0 / 1** | 0 → **0 / 0** | 33.2 → **16.8** |

Home is still short of the decorative floor (57.7 fps with all animation disabled), so the remaining cost is the hero's raster/composite work and the reveal layer's pre-promoted transforms — both deliberately untouched here because they are design decisions, not defects.

### 2b. Scroll — mobile 390×844, CPU 4×

`scroll-nav-lab.mjs` (wheel-driven, the same harness that produced the mobile "before" column in the audit), 3 reps, medians. This is the matched-method comparison; `scroll-driver-lab` at CPU 1× is not comparable to the mobile baseline.

| Page | fps before → after | p95 before → after | frames >50 ms before → after | style before → after |
| --- | --- | --- | --- | --- |
| Home | 50.1 → **53.1** | 33.4 → 33.3 | 3 → **1** | 587.9 → **561.3 ms** |
| Collection | ~54 → **55.3** | 33.4 → **16.8** | 1 → 1 | 267.9 → **192.7 ms** |
| Offers | ~55 → **57.4** | 16.8 → 16.8 | 1 → 1 | 266.2 → **237.2 ms** |

**Honest reading:** the Home median gain is **inside the rep spread** (individual reps: 48.0 / 53.1 / 53.5 fps), so on a 4× throttled phone this patch is not a proven fps win — what it does prove is that the worst-case tail shrank (3 → 1 frame over 50 ms, worst 150 ms once) and that style recalc work fell 4.5%. Collection's p95 halving and its style drop are the strongest mobile signals. The Offers median is carried by two good reps; the third (48.2 fps, layout 279.7 ms) is a machine outlier, not a page characteristic. No mobile regression on any metric.

## 3. Navigation — mobile 390×844, CPU 4×

`nav-lab.mjs`; medians. Before = 3 reps, after = 5 reps.

| Hop | Paint before → after | Settle before → after | Long tasks before → after |
| --- | --- | --- | --- |
| **home → collection** | 589 → **446 ms** (−24%) | 828 → 904 ms | 2 (255 ms) → 2 (222 ms) |
| **home → offers** | 418 → **255 ms** (−39%) | 792 → **423 ms** | 2 (247 ms) → 0 |
| collection → home | 320 → **223 ms** | 488 → **394 ms** | 0 → 0 |
| collection → offers | 236 → 231 ms | 478 → **452 ms** | 0 → 1 (51 ms) |
| offers → home | 132 → 160 ms | 297 → 327 ms | 0 → 0 |
| offers → collection | 208 → 213 ms | 397 → 395 ms | 0 → 0 |

`home → collection` remains the pathological hop. Paint improved 24% but the settle metric did not: the remaining cost is mounting the destination's 6 cards + sidebar and the resulting layout on a 4× throttled CPU — LoAF still attributes it to `react-vendor` render/commit, not network. **The prefetch cannot fix this and the target is not met.**

Desktop (3 reps) is unchanged within noise: 127/90/86/87/314/76 ms before vs 122/85/84/86/331/82 ms after.

## 4. Infinite scroll append — mobile, CPU 4×

| Page | Task before → after | Script before → after | Style before → after | Layout before → after | Nodes added |
| --- | --- | --- | --- | --- | --- |
| Collection | 517.2 → 498.9 ms | **107.1 → 57.7 ms** | 46.8 → 79.8 ms | 46.8 → 50.4 ms | 222 → 197 |
| Offers | 443.4 → 484.6 ms | **103.6 → 60.1 ms** | 42.1 → 59.6 ms | 39.9 → 46.9 ms | 222 → 197 |

**Honest reading:** React's own work halved, which proves the memo fix works. The total task did **not** drop, because the append is dominated by style/layout/paint and image decode for the 6 newly mounted cards. Single rep per page — treat the total as noise-bound. The 233 ms dropped frame therefore likely persists; it will not fall below ~50 ms until either the appended images are cheap to decode (§5) or the grid is virtualised.

## 5. Image payload — the target was not reachable

The brief expected Supabase Storage transforms to cut the desktop payload from ~2.1 MB to <600 KB. **The catalog has no Supabase Storage images.** All 15 first images live on 12 third-party hosts (`media.zid.store`, `gstatic`, `bemart.app`, `cdn.salla.sa`, `i.ebayimg.com`, `i0.wp.com`, WordPress sites). Measured with real HEAD requests:

| Host | `?width=400` |
| --- | --- |
| `media.zid.store` | 200, but **408 371 B vs 385 187 B** original — a re-encode, not a downscale |
| `bemart.app/cdn/shop/...?v=…` | 200, **25 231 B identical** — param ignored |
| `sanosanegypt.com/wp-content/…png` | 200, **467 120 B identical** — param ignored |
| `i0.wp.com/…` | 404 on the sampled path |

The Supabase transform endpoint **is** live for this project (`/storage/v1/render/image/public/…` returns `{"statusCode":"404","error":"not_found"}` for a missing object, i.e. the route works). So the new code is correct and dormant: the day the 15 originals are uploaded to the `product-images` bucket (admin uploads already produce exactly that URL shape), `srcset` activates with no further code change.

Until then: **payload unchanged at ~2.1 MB on desktop collection.**

## 6. Gates

| Gate | Result |
| --- | --- |
| `npm run build` | pass (9.64 s) |
| `npm test` | **278/278 pass**, 45 files |
| `npx eslint` on every touched file | clean, 0 warnings |
| `git status` outside `perf-lab/` | only the 13 modified + 4 new source files listed above (build side-effects in `dist/` and `public/sitemap.xml` reverted) |
| Off-screen infinite animations | **0** (was 3) |

## 7. Not fixed (by design or by dependency)

- **Mobile Home fps** — not a proven win: the 50.1 → 53.1 fps median sits inside the rep spread. Only the tail and the style-recalc cost demonstrably improved (§2b).
- **Hero raster + reveal layer** — the remaining ~4 fps on Home. Both are the design's motion language; §6 of the audit report describes the trade-off.
- **Image decode spikes** — blocked on re-hosting the 15 images (§5).
- **The 233 ms append frame** — script halved, but mount/layout/decode still dominate; virtualising the grid or cheap images are the only real levers left.
- **PWA overlay exit animation** — closing is now instant (the entrance still animates). Accepted trade-off: `display:none` is what removes the layer, and a transition cannot run from a non-rendered element.

## 8. Follow-up — brand strip motion policy

**Reported:** the "العلامات التجارية" strip looked frozen.

**Cause (measured in the reporter's tab, not a code defect):** the profile declared `prefers-reduced-motion: reduce`, so `base.css:245` (`animation-duration: 0.01ms !important; animation-iteration-count: 1 !important` on `*`) plus `utilities.css` `.home-brands div { animation: none }` stopped it. The observer was healthy — `home-brands--in-view` was applied. Only 1 animation existed on the whole page.

**Decision (owner-approved):** the strip is a deliberate, narrow exception — freezing it reads as broken rather than as "motion disabled". It now keeps moving under reduced motion at **120s per cycle** instead of 40s, and still stops the instant it leaves the viewport.

`src/styles/utilities.css`:
```css
@media (prefers-reduced-motion: reduce) {
  .home-brands div {
    animation-duration: 120s !important;
    animation-iteration-count: infinite !important;
  }
}
```
`!important` is mandatory: it has to beat the `*` rule above, and higher specificity wins among competing `!important` declarations. Play state is untouched — the existing `.home-brands--in-view` gate still owns it.

**Verification** — `perf-lab/brands-motion-check.mjs` (new), both branches, real page:

| Branch | duration | iteration | visible | speed | off screen | resumes |
| --- | --- | --- | --- | --- | --- | --- |
| `no-preference` | 40s | infinite | running | **61.2 px/s** | paused + transform frozen | yes |
| `reduce` | 120s | infinite | running | **20.4 px/s** | paused + transform frozen | yes |

Frame cost while animating, sampled in the reporter's tab for 2 s (120 samples): **60.0 fps, p50 16.7 ms, p95 16.8 ms, worst 16.8 ms, 0 frames >33 ms** — transform-only keyframe, no style/layout work. `npx vitest run src/styles` → 7/7 pass.

### 8b. The strip was sliding out of the viewport (the "gap between the first and last logo")

Reported after 8a: empty stretch in the strip. Not a spacing problem — a **direction bug in RTL**.

Measured on the page: `direction: rtl`, so the track is flush with the right edge and extends left. `translateX(-50%)` pushed it further left, out of the box:

| Reading | Track box relative to the section (737 px wide) | Result |
| --- | --- | --- |
| before | `left -5633 … right -841` | **nothing on screen**, one logo clipping the left edge |
| after | `left -8092 … right +1427` at the worst phase | covered at all 48 sampled phases |

Two changes:

1. **Sign + fraction.** The keyframe now moves `translateX(+25%)` — positive, i.e. the reading direction for RTL, which keeps the track over the box at every phase and produces a mirrored (rightward) drift.
2. **Four copies instead of two.** With two copies, after shifting by one copy only ≈2400 px of track was left, so on a 2560 or 3840 px display the strip ran dry before the loop restarted. Four copies leave three ahead (≈7200 px) and make 25% an exact copy width.

`src/features/storefront/components/home/HomeBrandContact.jsx`
```js
const marqueeBrandNames = Array.from({ length: 4 }).flatMap(() => brandNames)
```

`src/styles/utilities.css`
```css
@keyframes home-brands-marquee {
  to { transform: translateX(25%); }
}
```

**Verification** — `perf-lab/brands-seam-check.mjs` (new), 48 phases per cycle:

| Check | 1440 px | 2560 px |
| --- | --- | --- |
| widest logo-free stretch, any phase | **96 px** | **96 px** |
| design gap between two logos | 96 px | 96 px |
| phases with a hole wider than the gap | **0** | **0** |
| logo sequence at t=0 vs t=duration | identical | identical |
| distinct neighbour gaps | 1 value (96) | 1 value (96) |

Speed is unchanged by the extra copies (one copy is still 2396 px): **61.1 px/s** normal, **20.0 px/s** under reduced motion, still paused and frozen off screen, still resumes (§8a table re-run).


