---
paths:
  - "src/main.jsx"
  - "public/**"
  - "src/shared/utils/imageOptimizer.js"
  - "src/shared/ui/OptimizedImage.jsx"
  - "index.html"
---

# PWA & Media Rules

## Conventions
- The service worker is production-only. Dev must never install a cache-first shell (L3).
- Product images go through `OptimizedImage` → `optimizeImageUrl`; the fallback chain `optimized → raw → local placeholder` is owned there.

## Patterns
- Preferred: `if (import.meta.env.PROD) register('/sw.js')`. Bump `CACHE_NAME` in `public/sw.js` whenever the caching strategy changes.
- Preferred: unwrap Photon hosts (`i0.wp.com`…) to their real origin before proxying to `wsrv.nl`.
- Preferred: `<link rel="preconnect" href="https://wsrv.nl" crossorigin>` + `dns-prefetch` in `index.html`.
- Current truth: the wsrv URL carries **no** `&default=` parameter. It was added in round 4 and removed in round 5b because it forced a slow full-size proxy fetch for sources wsrv cannot reach (L8).
- Uploaded product images are downscaled + re-encoded to WebP before upload (`src/features/catalog/services/productImageCompress.js`); it returns the original file on any failure, so uploads never break.
- The collection grid column count lives on `.virtual-product-row` and MUST equal `MOBILE_COLUMNS`/`gridColumnSnapshot` in `src/shared/hooks/useVirtualGridMetrics.js` (L11).
- Anti-pattern: `sizes` that disagrees with the real CSS column count; keep it in sync with `editorial-atelier.css`.
- Anti-pattern: gating the image reveal on `await image.decode()` — reveal on `load` instead.

## Commands
- Verify: `npx vitest run src/shared/utils/imageOptimizer.test.js src/shared/ui/OptimizedImage.test.jsx`.
- On-device bytes/FPS: open `public/image-benchmark.html` on the phone.

See `memory-bank/lessons.md` L3, L8, L10.
