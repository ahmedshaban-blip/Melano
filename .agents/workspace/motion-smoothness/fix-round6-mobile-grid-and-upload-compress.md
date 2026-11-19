# Round 6 — mobile collection grid + on-upload compression

Follow-up to `.agents/workspace/motion-smoothness/` rounds 1–5b (image pipeline) and the parked
`perf-lab/out/image-lab.json` re-measurement.

## A. On-upload image compression (the parked "image #8" item)
Round 5b concluded the remaining slowness is **data, not code**: a 256KB PNG that no proxy can
shrink, and recommended compressing images at upload so no future product can introduce one.

- `src/features/catalog/services/productImageCompress.js` **(new)** — client-side downscale to a
  1600px longest side + WebP re-encode at q=0.82. Every failure path (unsupported type, already
  small, decode error, not actually smaller) returns the **original file**, so the upload flow can
  never break. `fitWithin()` is pure and unit-tested.
- `src/features/catalog/services/productImageUpload.js` — calls `compressProductImage` before the
  Supabase upload; filename/extension follow the compressed WebP.
- `src/features/catalog/services/productImageCompress.test.js` **(new)** — 7 tests: pure `fitWithin`,
  and the compress guard rails (non-compressible type, already-small, smaller result, larger result,
  decode failure, null input).

## B. Mobile collection grid: 1 → 2 columns (found while re-running the lab)
The lab run exposed the real mobile layout, which contradicts the loader's assumption.

- **Measured**: at a 390px viewport the real `.virtual-product-row` (the element that lays out the
  cards; `.collection-grid` is only the height spacer) computed `grid-template-columns: repeat(4, …)`,
  so a 350px row rendered **four 165px cards** while `useResponsiveGridColumns()` returned
  `MOBILE_COLUMNS = 2` and sliced products into rows of two. Result: half of every rendered row was a
  **skeleton placeholder**, the real images were `80vw` wide (four-up) but told `sizes="50vw"`, and the
  lab factored 0.5 on exactly those cards.
- The `≤560px` two-up intent lived in `part-93-collection-grid.css` but its own comment admitted the
  `grid-template-columns` there was **inert** (wrong selector), and it targeted 560px, not the 640px the
  hook uses. So the rule never applied and the breakpoints disagreed.
- **Fix**: one real `@media (max-width: 640px)` rule scoped to `.virtual-product-row`, keeping
  `grid-template-columns: repeat(2, …)`. Extracted to a new partial
  `src/styles/editorial-atelier/part-04b-virtual-product-row.css` (the containing file would otherwise
  have exceeded 80 lines) and imported in the same cascade position via `editorial-atelier.css`.
  The hook's `MOBILE_COLUMNS`/comment now matches (loader and CSS both 2 at ≤640px).
- `sizes="(max-width: 1100px) 50vw, 25vw"` becomes **correct** once the row is two-up (2-up = 50vw),
  so the image-loader `<sizes>` mismatch resolved itself; no `sizes` change was needed.

### Honest limits / not fixed
- **The payload is still large** (`mobile-390-collection` transfer ≈ **2.2MB** across 160 requests).
  That is the longer-standing policy decision: the wsrv proxy is **off by default** (`.env`
  `VITE_IMAGE_PROXY=off`) because some Egyptian ISP networks cannot reach wsrv.nl, so full-size
  originals are served from their origins by design. Enabling the proxy for a network that can reach
  it is the documented alternative (`.env.example`, `imageOptimizer.constants.js`). Not changed here.
- Rendering is verified by computed columns and card boxes, **not** by a device frame-rate trace
  (same limitation as prior rounds — the agent browser is not a valid observer; see L9).

## Verification
- `npx vitest run` → **62 files, 371 tests passed** (the first full run showed 1 failure in
  `OffersPage.test.jsx`; it passes in isolation and on re-run — **pre-existing flake**, unrelated:
  an IntersectionObserver async-timing race, untouched this round).
- `npx eslint .` → 0 problems.
- `npm run build` → built in ~20s; sitemap generated (315 active products).
- Repo-wide scan → **no non-test `src`/CSS file exceeds 80 lines**.
- Runtime (Playwright vs the production build): `/collection` computed columns
  **390px → 2 cols** (row 350px, card 169px, no half-row skeletons), 900px → 2 cols, 1440px → 4 cols.
