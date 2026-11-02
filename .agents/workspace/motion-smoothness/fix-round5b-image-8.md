# Round 5b — image #8 (`taypharmacies.com`) always fails

## What the user saw (correctly)
Chrome now works: **14 of 15** product images load (9–35KB each). One image — #8,
`taypharmacies.com/.../AZHA-PEELING-SOLUTION-30ML-PARABEN-FREE.png` — always fails / times out.

## Why image #8 is different (measured)
`wsrv.nl` **cannot fetch this source at all** — it answers **HTTP 404** on every
variant tried (`output=webp`, `output=jpg`, bare resize, retries). `images.weserv.nl`
does the same. The origin itself is fine:

| Request | Result |
| :--- | :--- |
| origin (`taypharmacies.com/...png`) direct | **200 — 256 KB** (a PNG) |
| `wsrv.nl?url=...&w=400&output=webp` | **404** |
| `images.weserv.nl?url=...&w=400&output=webp` | **404** |
| `wsrv.nl?url=...&default=<origin>` | 200 — **251 KB** (proxied original, ~1.4 s) |
| `wsrv.nl?url=...&errorredirect=…` | 200 — 2.8 KB (a placeholder, not the real image) |

So the image is a **256 KB uncompressed PNG** AND the shop refuses wsrv. There is no
proxy that can both reach it and shrink it.

## Why it looked like a hard failure
The round-4 `&default=` parameter made wsrv **proxy the full-size original** whenever
it could not transform a source. For this 251 KB file on a slow phone that is a very
long wait, and the benchmark's 20 s timeout reported it as `ERR`.

## Fixes applied
1. **Removed `&default=`** from `src/shared/utils/imageOptimizer.js`. Measured
   difference for this image on the dev machine:
   - with `default`: one 251 KB request, ~1.4 s (proxy fetches the original).
   - without: wsrv **fails fast** (60–370 ms), then `OptimizedImage` fetches the same
     original **directly** (355 ms). Strictly faster, and a large file is never routed
     through a cold proxy.
   `OptimizedImage` already falls back `optimized → raw → local placeholder`, so removing
   `default` loses nothing (no broken image; the placeholder still catches a total failure).
2. Benchmark timeout lowered 20 s → 12 s so one bad image cannot stall the report.

## The remaining reality (a data problem, not a code one)
Image #8 will still be ~256 KB until the **source file is compressed**. No client-side
or proxy change can shrink a file a proxy cannot reach. Two ways to remove it:
- **Now:** re-upload the image for that product as a compressed JPEG/WebP (~15–30 KB) via
  the admin inventory screen (an uploaded file is served from Supabase Storage, not wsrv,
  so it also stops depending on the proxy).
- **Systemic (recommended next):** compress images **on upload** in
  `src/features/catalog/services/productImageService.js` (`uploadedProductImageUrl`) so no
  future product can introduce a multi-hundred-KB asset. That is a separate, small change.

## Verification
- `npx vitest run` → 53 files, 308 tests passed.
- `npx eslint` on touched files → 0 problems.
- Updated `imageOptimizer.test.js` to assert `default` is absent.
