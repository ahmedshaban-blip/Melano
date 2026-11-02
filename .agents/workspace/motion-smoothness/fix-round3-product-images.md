# Round 3 — Product images disappeared: root cause & fix

## Symptom
Product images stopped appearing. Two surfaces were checked live.

## What was actually wrong (only ONE surface)
1. **Home page product sections — FINE.** Images are `loading="lazy"`, so they
   load on approach; after scrolling, 7/8 loaded, 0 errors. Not a bug.
2. **`/collection` (and the virtualized product surfaces) — BROKEN.** The
   `[data-testid="virtual-product-grid"]` element existed and reported its full
   spacer height (4080px, so data was present), but `.virtual-product-row` = 0,
   `.product-card` = 0, and therefore **no product image was ever in the DOM**.
   Same at every scroll position. No console errors.

So "images no longer appear" = the virtualized grid mounted **zero rows**.

## Root cause: React Compiler memoized the virtualizer component
The repo enables React Compiler (`vite.config.js`: `babel({ presets:
[reactCompilerPreset()] })`, with `<StrictMode>` in `main.jsx`).

`VirtualizedProductGrid` uses `useWindowVirtualizer` from
`@tanstack/react-virtual`. That hook owns mutable measurement state and drives
its **own** re-renders from `getVirtualItems()`. Under the compiler's automatic
memoization the component stopped re-rendering when the virtualizer reported a
new visible range, so `getVirtualItems()` kept returning its empty first result:
the spacer was sized correctly but **no row, no card, no image** was mounted.

### Proof
- Adding `'use no memo'` (React's supported escape hatch for libraries that
  manage their own state) to the top of `VirtualizedProductGrid.jsx` made the
  rows appear immediately: `virtual-product-row` 0 → 3, `product-card` 0 → 3,
  all three product images loaded.
- The compiled module went from `react-compiler-runtime` + `_c(...)` memo cache
  to plain imports.
- A new regression test that renders the **real** virtualizer
  (`VirtualizedProductGrid.realVirtualizer.test.jsx`) **fails without the
  directive and passes with it** — confirming vitest runs the same compiler pass.

## Fix
- `src/features/catalog/components/VirtualizedProductGrid.jsx`: added
  `'use no memo'` (with a comment explaining why).
- `src/features/admin/search-insights/components/SearchInsightsVirtualTable.jsx`:
  same directive. It already carried a `react-hooks/incompatible-library` eslint
  disable and a comment saying it must stay "outside React Compiler memoization",
  but the actual directive was missing — so the admin insights table had the same
  latent bug. The comment referenced the intent; the directive now enforces it.

## Regression guard
- `src/features/catalog/components/VirtualizedProductGrid.realVirtualizer.test.jsx`
  — renders the real `useWindowVirtualizer` (no library mock) and asserts at
  least one row and one card reach the DOM. The sibling test mocks the
  virtualizer, which is exactly why this shipped unnoticed.

## Verification
- `npx vitest run` → 53 files, 306 tests passed.
- `npx eslint` on the three touched files → 0 problems.
- Live: `/collection` mounts 3 rows / 3 cards / 3 loaded images at rest; after
  scrolling, 6 rows / 6 loaded images. Grid height and lazy loading intact.
- Home page product images unaffected (lazy, load on approach).

## Lesson
Any component wrapping a TanStack Virtualizer (or another library that owns its
own render scheduling) must carry `'use no memo'` while React Compiler is on.
Mocking the virtualizer in tests hides this class of bug; at least one test
should exercise the real one.
