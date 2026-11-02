# Fix — product images slow to appear on phone (round 4)

## Symptom (user, Egyptian Arabic)
"الصور علي الديسكتوب بتظهر بينما علي الهاتف بتاخذ وقت طويل للظهور" — images appear
fast on desktop but take a long time on a real phone (LAN dev server, cold cache).

## Root cause (confirmed, reproduced live)
Every product image is proxied through `wsrv.nl` by `optimizeImageUrl`
(`src/shared/utils/imageOptimizer.js`). **wsrv refuses some real catalogue sources
with HTTP 400/404.** Verified live:

- `https://i0.wp.com/assaliyacenter.com/.../22539_1.jpg?fit=1024%2C1024&ssl=1` → **400**
- `https://taypharmacies.com/.../AZHA-PEELING-...png` → **404**

Roughly 1 in 8 live catalogue images fails. On failure `OptimizedImage` fell back
to the **raw, unproxied, full-size original**, dropped `srcset`/`sizes`, and paid
a second round trip first. Measured for the `i0.wp.com` card: the wsrv attempt
wastes ~460 ms, then the full original is **96.8 KB / ~789 ms** where a ~15 KB
webp was due.

Desktop hid this behind a warm cache on localhost; the phone is cold and pays the
failed request plus the heavy fallback.

Contributing causes:
- **No `preconnect` to `wsrv.nl`** — on a cold phone the first image paid DNS +
  TCP + TLS before a byte moved.
- **`sizes` did not match the real CSS columns** (`50vw` on ≤639px while the grid
  is 1 column = 100vw), so candidate selection was based on a false hint.
- **`await image.decode()` gated the fade**, serialising
  `network → decode → state → 300ms fade`.
- **No product image was `fetchpriority="high"`** — above-the-fold ones queued
  behind everything else.

## Fix (design-preserving)
| # | File | Change |
| :-- | :-- | :-- |
| P0 | `src/shared/utils/imageOptimizer.js` | Added `&default=<same source>` to the wsrv URL. wsrv now serves the original on the FIRST request when it cannot transform, so there is no failed round trip and no unproxied oversized fallback. |
| P0 | `src/shared/utils/imageOptimizer.js` | **Unwrap Photon hosts** (`i0.wp.com`…`i3.wp.com`) to their real origin before proxying. wsrv refuses those hosts outright (live 400), so images behind them could only ever return the full-size original — measured **99KB**. The real origin compresses through wsrv to **17KB** (5.7× smaller) and now works. |
| P0 | `index.html` | `<link rel="preconnect" href="https://wsrv.nl" crossorigin>` + `dns-prefetch`. Removes DNS+TLS from the cold-phone critical path. |
| P1 | `src/features/catalog/components/ProductCard.jsx` | Fixed `sizes` to the truth: `(max-width:640px) 100vw, (max-width:1100px) 50vw, 25vw`. Added `priority` prop → `loading="eager"` + `fetchPriority="high"` for the first row. |
| P1 | `src/features/catalog/components/VirtualizedProductGrid.jsx` | Pass `priority={virtualRow.index === 0}` so the first visible row loads eagerly at high priority. |
| P1 | `src/shared/ui/OptimizedImage.jsx` | Reveal on `load` instead of after `await image.decode()`; decode is still kicked off in the background. `decoding="async"` + the pulse skeleton keep it flash-free. Removed the now-dead `decodeIdRef`/`useRef`. |

## On-device measurement tool
`public/image-benchmark.html` — a dev-only page (documented at the top of the file) the
human can open on the real phone, e.g. `http://<lan-ip>:5173/image-benchmark.html`. Two
buttons:
- **قياس سرعة الصور** — fetches every active product's image through the real
  `optimizeImageUrl` and reports per-image status/bytes/time plus a total (measured on the
  dev machine: 15 images, **19KB average, 0.28MB total, 14/15 OK**; the one failure is a
  source that 404s on its own host, not a wsrv/our problem).
- **قياس سلاسة الحركة (FPS)** — samples requestAnimationFrame for 4s while the user scrolls
  and reports average FPS and dropped-frame percentage. This is the number that cannot be
  measured off-device.

## Verification
- `npx vitest run` → 53 files, 306 tests passed.
- `npx eslint` on all touched files → 0 problems.
- Live: `preconnect` present; every wsrv `src` carries `default=`; the first card
  is `eager` + `fetchpriority="high"`; the previously 400-ing `i0.wp.com` image
  now loads through wsrv (`naturalWidth 650`, no fallback marker, `currentSrc`
  stays on `wsrv.nl`).
- Updated `src/shared/ui/OptimizedImage.test.jsx` to assert the new reveal
  contract (reveal on load, decode still requested) — a deliberate, intended
  behaviour change, not a weakened test.
- Added `default=` assertions to `src/shared/utils/imageOptimizer.test.js`.

## Honest limits
- **No on-phone timing was measured** (no device profiler). The magnitudes above
  are from live HTTP probes and DOM inspection from the dev machine.
- `perf-lab/out/image-lab.json` is stale (predates `imageSrcSet.js`); do not read
  its `withSrcset: 0` as current. Re-run `perf-lab/image-lab.mjs` on a throttled
  mobile profile after this change for a valid baseline.
- The LAN dev server is inherently slower than localhost (unbundled modules, cold
  caches); it amplifies but does not cause these issues. Re-verify on production.
