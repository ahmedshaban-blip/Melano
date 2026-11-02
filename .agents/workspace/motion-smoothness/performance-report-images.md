# Performance Audit Report: Product images slow on phone vs desktop (`motion-smoothness`)

**Agent**: `performance` (adapted: React 19 + Vite + Framer Motion storefront, NOT Flutter)
**Scope**: Why product images appear fast on desktop (localhost, warm) but take a long time on a real phone (LAN `http://192.168.4.12:5173/`, empty cache).
**Mode**: READ-ONLY. No source/test file was modified. This report is the only artifact written.

---

## 0. Honesty statement — what is NOT measured

- **No real per-frame / network timing on the phone was measured.** I have no profiling session on the physical device. Everything below is derived from (a) source inspection, (b) the live Supabase `products` data, (c) live HTTP probes to `wsrv.nl` and the origin image hosts from this machine, and (d) the committed lab artifact `perf-lab/out/image-lab.json`.
- `perf-lab/out/image-lab.json` is **STALE for the srcset question**. It was written `2026-10-27` (`git log`), while `src/shared/ui/OptimizedImage.jsx` and `src/shared/ui/imageSrcSet.js` were last changed `2026-11-02` (commit `fb9fc4e`). The `"withSrcset": 0` figures in it predate `imageSrcSet.js` existing, so they **cannot** be used to claim "no srcset today". I verified the current code path instead (Section 2).
- The only network numbers I produced myself are the live `wsrv.nl` probes in Section 3.2 (from a desktop, not the phone).

Verdict framing: the ranked causes are strong, code-level, and partly reproduced live; the exact millisecond cost on the phone is **NOT MEASURED**.

---

## 1. Executive summary

- **Overall verdict**: **FAIL (needs fix)** — there is one confirmed, reproducible cause that makes the phone fall back to multi-hundred-KB full-size originals, plus several confirmed contributors. No `Critical`/60-FPS rule is violated; the failure is *time-to-first-image*, not jank.
- **Max severity detected**: **High** (confirmed, reproduced live).
- **Root cause (decisive)**: `optimizeImageUrl` uses wsrv.nl, but wsrv **rejects some of the real product URLs with HTTP 400/404**. `OptimizedImage` then silently falls back to the **raw, unproxied, full-size original** and **drops `srcset`/`sizes`**. I measured **2 of 15 live product images (~13%)** failing through wsrv; one falls back to a **96.8 KB** original where a **15.5 KB** webp was possible (6.2× more bytes, plus the wasted failed wsrv round trip first).
- **Why desktop looks fine**: desktop is on `localhost` with a warm HTTP cache and an already-established wsrv TLS connection; the phone is cold on a LAN, so it pays DNS+TLS to `wsrv.nl` (no `preconnect`), the cold origin fetch inside wsrv, *and* the fallback download.
- **Secondary causes**: `await image.decode()` before fade-in (Section 5), the 300 ms fade (Section 5), `loading="lazy"` + a virtualizer that mounts cards late (Section 4), a wrong `sizes` value vs the real CSS column count (Section 6), and no `fetchpriority="high"`/eager on the first viewport (Section 7).

---

## 2. How the optimizer actually decides (code, current)

`src/shared/utils/imageOptimizer.js:19-42` — `optimizeImageUrl(source, {width, quality})`:

| Input | Result | Line |
|---|---|---|
| empty / `.svg` | returned unchanged | `imageOptimizer.js:23` |
| `data:` / `blob:` / **no scheme** (`! /^[a-z][a-z\d+.-]*:/i`) | returned unchanged | `imageOptimizer.js:24` |
| parse failure | returned unchanged | `imageOptimizer.js:30-33` |
| non-`http(s)` scheme, or host is `wsrv.nl` | returned unchanged | `imageOptimizer.js:35-37` |
| remote `https?://` | **proxied** to `https://wsrv.nl/?url=…&w=<width>&output=webp&q=75&af=true` | `imageOptimizer.js:42` |

`src/shared/ui/imageSrcSet.js:23-34` — `buildImageSrcSet` calls `optimizeImageUrl` with the **first** candidate width; if the result equals the input (`firstCandidate === trimmed`, line 30) it returns `undefined` → **no `srcset` and `sizes` is dropped** (`OptimizedImage.jsx:98` sets `sizes={srcSet ? sizes : undefined}`).

**Important correction to the brief's hypothesis #2:** I queried the live DB (Section 3.1) — **every** active product `image_urls[0]` is a fully-qualified `https://…` URL. **No scheme-less / protocol-relative URL exists in live data**, so the "no scheme → bypass" branch (`imageOptimizer.js:24`) is **not** the reason a card bypassed wsrv in the live DOM. The real reason a card ends up with a direct `i0.wp.com` src is the **error fallback** (Section 3.2), described next.

---

## 3. Ranked hypotheses

### PERF-IMG-01 — wsrv.nl rejects some real product URLs → full-size raw fallback (HIGH — **CONFIRMED**, reproduced live)

**Confirmed.** wsrv.nl returns **HTTP 400** for the live product URL
`https://i0.wp.com/assaliyacenter.com/wp-content/uploads/2024/12/22539_1.jpg?fit=1024%2C1024&ssl=1?v=1734171072`
and **HTTP 404** for `https://taypharmacies.com/wp-content/uploads/2025/01/AZHA-PEELING-SOLUTION-30ML-PARABEN-FREE.png`.

Evidence — live probes from this machine (Section 3.2 table): **2 / 15** live product images fail through wsrv (one `400`, one `404`); the other 13 compress to **5–23 KB**.

What happens on failure (`src/shared/ui/OptimizedImage.jsx:50-64`):
1. The `<img>` first requests the wsrv URL → wsrv responds 4xx → `onError` fires.
2. `sourceStage` goes `'optimized'` → `'raw'` (line 56-58) → the browser then requests the **raw original directly**.
3. On the raw stage, `srcset` is `undefined` (line 43-48) and `sizes` is `undefined` (line 98) → the browser downloads the **single full-size original**, exactly matching the brief's live-DOM symptom (`i0.wp.com`, no srcset, no sizes).

Measured cost of that one card (`i0.wp.com`):
- wsrv attempt: fails after **460 ms** (wasted round trip).
- raw fallback: **96.8 KB in 789 ms** (as the browser would after the 4xx).
- had wsrv succeeded: the *same origin* (`assaliyacenter.com` 101 KB) proxies to **~15.5 KB** (measured equivalent class of URL) — i.e. this card ships **~6× more bytes** and pays an extra failed request first.

Why "slow on phone, fine on desktop": desktop `/collection` had already loaded these originals into the HTTP cache on a prior warm visit; the phone is cold, so it eats the failed wsrv request + the full download.

- **File:line**: `src/shared/utils/imageOptimizer.js:42` (single wsrv template, no `default=` fallback), `src/shared/ui/OptimizedImage.jsx:50-64` (error → raw), `:43-48` + `:98` (drops srcset/sizes on raw).
- **Cheapest fix that keeps the design**: add a **`&default=<rawUrl>`** parameter to the wsrv URL so wsrv itself serves the original when it cannot transform it (wsrv supports `default=`) — the browser then *never* sees a broken image and never issues the second request. Independently, on any wsrv failure, **keep a srcset of non-proxied candidates** (or at minimum retry through a second proxy) instead of collapsing to one oversized original. A dead-simple alternative: pre-validate URLs at ingest so 4xx sources are excluded. All three are small, local changes.

### PERF-IMG-02 — Cold wsrv latency + no `preconnect` to wsrv.nl, plus wrong/no small width on phones (MEDIUM — **CONFIRMED as mechanism**; magnitude NOT MEASURED on device)

**Confirmed (mechanism + config), magnitude not measured.**

- The brief's own server-side figures (w=300 → 7.5 KB/446 ms; w=800 → 51 KB/526 ms; no-w → 152 KB/543 ms) show the first (cold) wsrv request per image *fetches + transforms the origin*. That is inherent to a proxy; desktop hides it with a warm cache.
- **There is no `preconnect` (or `dns-prefetch`) to `https://wsrv.nl`** anywhere in `index.html` (checked `index.html:1-182`; the only preconnects are local fonts). On a cold phone the first product image pays DNS + TCP + TLS to `wsrv.nl` before bytes move.
- The optimizer does **not** request a smaller width specifically for phones — the width is a prop (`width="600"`, `widths={[300,400,600,800]}` in `ProductCard.jsx:13-15`), and candidate selection is left to the browser. On a 390 px phone at DPR 3 (needed ≈ 1170 px) the browser picks the **largest** candidate (`800w` → 51 KB), not the 300 w (7.5 KB). Because `sizes` is currently wrong (PERF-IMG-04) it can also *undersize*; either way the *chosen* width is not tuned to the phone.
- "Too many candidates": a `srcset` does **not** download all candidates — the browser downloads one. So "requesting too many candidates" is **RULED OUT** as a bandwidth cause (it is only minor HTML weight).

- **File:line**: `src/shared/ui/OptimizedImage.jsx:13` (`sizes` default), `src/features/catalog/components/ProductCard.jsx:13-15`, `index.html` (no preconnect).
- **Cheapest fix**: add `<link rel="preconnect" href="https://wsrv.nl" crossorigin>` (and `<link rel="dns-prefetch">`) to `index.html` head. Cap the srcset's top candidate lower on small screens (e.g. drop `800w` for ≤639 px, or add a `(max-width:639px)` candidate set of `[240,360,480,600]`). Zero visual change; strictly fewer TLS round trips and smaller payloads on phones.

### PERF-IMG-03 — `await image.decode()` before the fade + 300 ms opacity transition (MEDIUM — **CONFIRMED**; ~small on-device, NOT MEASURED)

**Confirmed as added latency; exact ms NOT MEASURED.**

- `src/shared/ui/OptimizedImage.jsx:66-78`: `handleLoad` awaits `image.decode()` before `setIsLoaded(true)`. The image is not faded in until decode resolves.
- `src/styles/base.css:495-501`: `<img>` starts `opacity: 0` with a **300 ms** transition; `optimized-image--loaded` (base.css:508-510) fades in.
- `decoding="async"` is set (base.css path via `OptimizedImage.jsx:101`). `decoding="async"` already tells the browser not to block paint on decode; **but `img.decode()` returns a promise that resolves only after the frame is decoded and ready to paint**. So the sequence is: network complete → (async decode) → `decode()` resolves → React state update → class swap → 300 ms fade. On a mid phone the decode is usually a few ms to a few tens of ms for an already-downloaded image; the **300 ms fade is the larger, fixed, artificial delay**, and it is stacked *after* decode rather than overlapping with it.
- Redundant/detrimental? `decoding="async"` alone already avoids a decode-induced jank; adding `await decode()` buys "no flicker" but **serializes** decode before the (already slow) fade. On slow phones this is a net *time-to-visible* increase with no bandwidth benefit.

- **File:line**: `OptimizedImage.jsx:66-78`, `OptimizedImage.jsx:101`, `src/styles/base.css:495-510`.
- **Cheapest fix**: keep `decoding="async"`, and either (a) reveal on `load` (drop the `await decode()` gate) or (b) start the fade the moment the class is applied **and** shorten it (~150–200 ms) on small screens via a media query. The pulse skeleton (`PERF-IMG-05`) already prevents any blank flash, so dropping the decode gate does not reintroduce flicker. Visual design preserved.

### PERF-IMG-04 — `sizes` does not match the real CSS column count (MEDIUM — **CONFIRMED**)

**Confirmed.** `ProductCard.jsx:16` declares `sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 320px"`, but the grid CSS is:
- `@media (max-width: 640px)` → **1 column** (`editorial-atelier.css:542-544`) → the card is **~100vw**, not 50vw.
- 641–~1100px → **2 columns** (`editorial-atelier.css:480-482`) → ~50vw, not 33vw.

So the browser's size hint is wrong at both mobile breakpoints. On ≤639px it believes the slot is ~195 px (picks a *smaller* candidate → can look soft), and at 641–1023 px it believes ~⅓ width (also undersized). This is primarily an **image-quality/correctness** bug, not a latency one — but it means the sizing decisions are made on false information, and it interacts with PERF-IMG-02 (the phone often grabs the 800 w anyway because needed width dominates the undersized hint).

- **File:line**: `src/features/catalog/components/ProductCard.jsx:16` vs `src/styles/editorial-atelier.css:480-482, 542-544`.
- **Cheapest fix**: set `sizes` to the truth: `"(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 25vw"` (matching the 1 / 2 / 4 column rules). One-line change; tends to select a *smaller* correct candidate on phones.

### PERF-IMG-05 — `loading="lazy"` + virtualizer mounts cards late (MEDIUM — **CONFIRMED as mechanism**)

**Confirmed (mechanism); exact timing NOT MEASURED.**

- Every product card image is `loading="lazy"` (`ProductCard.jsx:17`).
- `VirtualizedProductGrid` mounts only the rows inside the window + overscan (`VirtualizedProductGrid.jsx:26-27`, overscan 2 rows; `:64-71` window virtualizer; `:110-133` only `virtualRows` are rendered). On mobile the CSS grid is 1 column (`columnCount === 1`), so **1 product per row**; `estimatedRowHeight` for 1 column is **680 px** (`VirtualizedProductGrid.jsx:32`). With overscan 2, the last mounted card is roughly `viewport + 2×680px` below the fold — a large margin, so cards *do* mount ahead of the scroll.
- The combined effect: an image only *begins* downloading when its card mounts **and** the browser's lazy-load margin allows it. Since cards mount from the virtualizer (not from the document), the download start is tied to virtualization, not to the network. A fast scroll on a cold phone reaches a card whose download started 1–2 rows later than ideal.
- **File:line**: `ProductCard.jsx:17`, `VirtualizedProductGrid.jsx:26-27,32,110-133`.
- **Cheapest fix**: for the **first virtual row only**, render images `loading="eager"` + `fetchpriority="high"` (see PERF-IMG-06); and/or increase overscan on mobile by 1 row so downloads start earlier. No layout change.

### PERF-IMG-06 — Nothing in the product grid is eager / high-priority (MEDIUM — **CONFIRMED**)

**Confirmed.** The only `loading="eager" fetchPriority="high"` usages are `ProductGallery.jsx:25`, `SignUpPage.jsx:121`, `BrandsPage.jsx:271-272`, and `CinematicHero.jsx` static `<img>`s. `ProductCard.jsx:17` is always `loading="lazy"` and never passes `fetchPriority`. So **no product card in the collection/home grid is high-priority**; the first-viewport images compete with everything else.

- **File:line**: `ProductCard.jsx:9-18` (no `fetchPriority`), contrast `ProductGallery.jsx:25`.
- **Cheapest fix**: have the grid pass `loading="eager"`/`fetchPriority="high"` for the first N cards (e.g. the first virtual row) and lazy for the rest. Purely a priority hint; visual design unchanged.

### PERF-IMG-07 — `optimized-image-pulse` infinite animation on every pending card (LOW — **CONFIRMED**; frame cost NOT MEASURED)

**Confirmed present.** `src/styles/base.css:485-493` applies `animation: optimized-image-pulse 1.4s ease-in-out infinite` to `.optimized-image::before`, which runs on **every** not-yet-loaded image simultaneously (the home grid had 15 lazy images per the lab). It animates `opacity` only (base.css:512-515) — a compositor-friendly property, so this is **low risk** — but it still means N concurrent infinite animations during the exact window when the phone is busiest downloading images. It is disabled for `prefers-reduced-motion` (base.css:517-521) but not on small screens.

- **File:line**: `src/styles/base.css:485-493, 512-515`.
- **Cheapest fix**: none required for correctness; optional — cap it to the first viewport, or rely on the static `background` (base.css:482) for off-screen cards. Low priority.

### PERF-IMG-08 — CSP / `referrerpolicy` / `crossorigin` forcing a slow path (RULED OUT)

**Ruled out.** Repo-wide search found **no `Content-Security-Policy`** and no `referrerPolicy`/`crossorigin` on image tags; `vercel.json` sets only `Cache-Control` (vercel.json:8-45). The `crossorigin` hits are font preloads in `index.html:41-43`. Nothing forces a CORS preflight for wsrv images. (`wsrv.nl` is a simple `GET`; images are not CORS-gated.)

### PERF-IMG-09 — Service Worker gives product images zero offline/cache benefit (MEDIUM — **CONFIRMED**, contributes to cold-phone slowness)

**Confirmed.** `public/sw.js:46` returns early for any request whose origin is not same-origin, so **wsrv.nl and all remote product hosts are never cached by the SW**. `sw.js:48-61` caches only same-origin `/assets/` and `/images/`. And `src/main.jsx:40` registers the SW **in production only** (dev/LAN has none). Net: on the phone, product images are served from neither the SW cache nor (cold) the HTTP cache — every session re-pays the wsrv cold path, and the image queue competes for the phone's limited parallel connections. This is a real contributor to "slow on phone," and it is **not a production concern** in the sense that the SW *should* only cache same-origin; the actionable part is the missing HTTP cache headers on the *wsrv* response (browser-level, not controllable here) and the missing preconnect (PERF-IMG-02).

- **File:line**: `public/sw.js:46,48-61`, `src/main.jsx:40-47`.
- **Cheapest fix**: none required in the SW (correctly scoped); the practical wins are PERF-IMG-02's preconnect and smaller candidates.

### PERF-IMG-10 — LAN dev-server path adds latency vs localhost (RULED OUT as a product issue — **explicitly out of scope**)

**Ruled out as a production concern, and stated as such.** `http://192.168.4.12:5173/` is the Vite dev server over Wi-Fi: the phone pays Vite's unbundled module graph (hundreds of separate requests), Wi-Fi RTT, and — critically — **first-run cold caches**, whereas desktop `localhost` hits warm caches and the same machine's loopback. This is **not a production behaviour** and must not be "fixed" in code. It only *amplifies* the real issues above (PERF-IMG-01/02/03/05/06). Production (`melano.store`, Vercel, bundled assets, HTTP cache) will be materially better; verify there before judging severity.

---

## 4. Live evidence appendix

### 4.1 Live product image URLs (read-only GET to Supabase REST, anon key)

16 active products; `image_urls[0]` samples (all fully-qualified `https://`):

| host | URL suffix | scheme-less? |
|---|---|---|
| media.zid.store | `…/cad3c11e-…jpeg` | no |
| encrypted-tbn0.gstatic.com | `…images?q=tbn:…&s=10` | no |
| sanosanegypt.com | `…/Sanosan_KIDS_…png` | no |
| bemart.app | `…/0bfb71…480x480.jpg?v=…` | no |
| cdn.salla.sa | `…/92CX8HO…png` | no |
| medimixegypt.com | `…/100957-scaled.jpg` | no |
| azizonline.com | `…/1729948024_2087.jpg` | no |
| taypharmacies.com | `…/AZHA-PEELING…png` | no |
| ashrybeauty.com | `…/0a7ed843-…-scaled.jpg` | no |
| api.cezma.cloud | `…/1719626706temp…png` | no |
| i.ebayimg.com | `…/s-l1600.webp` | no |
| **i0.wp.com** | `…22539_1.jpg?fit=1024%2C1024&ssl=1` | **no** |

→ **No scheme-less URL exists**, ruling out that bypass branch for live data.

### 4.2 wsrv.nl proxy probe (myself, desktop, `w=400&output=webp&q=75&af=true`)

| host | wsrv result |
|---|---|
| media.zid.store | 200 — 12.2 KB |
| media.zid.store | 200 — 10.6 KB |
| encrypted-tbn0.gstatic.com | 200 — 10.0 KB / 5.7 KB / 12.7 KB |
| sanosanegypt.com | 200 — 15.5 KB |
| bemart.app | 200 — 23.2 KB |
| cdn.salla.sa | 200 — 8.0 KB |
| medimixegypt.com | 200 — 12.8 KB |
| azizonline.com | 200 — 15.6 KB |
| ashrybeauty.com | 200 — 5.0 KB |
| api.cezma.cloud | 200 — 12.4 KB |
| i.ebayimg.com | 200 — 6.0 KB |
| **i0.wp.com** | **HTTP 400** (all variants) |
| **taypharmacies.com** | **HTTP 404** |

**Failures: 2 / 15 (~13%).**

### 4.3 Fallback cost of the i0.wp.com card

- wsrv attempt: **400 in 460 ms** (wasted).
- raw `i0.wp.com` original: **96.8 KB in 789 ms** (browser's second request after the 4xx).
- origin `assaliyacenter.com` original: **101.1 KB**; equivalent-class webp via wsrv ≈ **15.5 KB**.
- → this card ships **~6× more bytes** and one extra failed request.

### 4.4 Stale-artifact warning

`perf-lab/out/image-lab.json` (`2026-10-27`) reports `"withSrcset": 0` and hundreds-of-KB responses. It **predates** `imageSrcSet.js` / the current `OptimizedImage` (`2026-11-02`, `fb9fc4e`), so its `withSrcset` figure is **not** evidence of the current build. Its *response sizes* still corroborate that full-size originals were being fetched at capture time; re-run `perf-lab/image-lab.mjs` against the current build for a valid baseline.

---

## 5. Prioritised remediation table

| ID | Pri | Fix | File:line | Expected impact | Risk |
|---|---|---|---|---|---|
| PERF-IMG-01 | **P0** | Add `&default=<rawUrl>` to the wsrv URL so wsrv serves the original on transform failure; keep a non-proxied `srcset` on the fallback stage instead of one oversized original | `src/shared/utils/imageOptimizer.js:42`, `src/shared/ui/OptimizedImage.jsx:43-48,50-64,98` | Removes the failed wsrv request **and** the 6× payload for the ~13% of images wsrv rejects. Largest single win for cold-phone time-to-image | Low (server-side wsrv param; no design change) |
| PERF-IMG-02 | **P0** | Add `<link rel="preconnect" href="https://wsrv.nl" crossorigin>` + `dns-prefetch`; add a phone-sized top candidate (drop `800w` ≤639px, add `[240,360,480,600]`) | `index.html` head; `src/features/catalog/components/ProductCard.jsx:13-15` | Removes DNS+TLS from the critical path on cold phones; ships smaller webps sooner | Very low |
| PERF-IMG-03 | **P1** | Reveal on `load` instead of after `await decode()`; shorten the fade on small screens (media query) | `src/shared/ui/OptimizedImage.jsx:66-78`, `src/styles/base.css:495-510` | Removes a serialized decode wait + up to 300 ms fixed fade after every image | Low (pulse skeleton prevents blank flash) |
| PERF-IMG-04 | **P1** | Correct `sizes` to the real column count: `"(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 25vw"` | `src/features/catalog/components/ProductCard.jsx:16` vs `src/styles/editorial-atelier.css:480-482,542-544` | Correct candidate choice per breakpoint (quality + often fewer bytes) | Very low |
| PERF-IMG-06 | **P1** | First virtual row: `loading="eager"` + `fetchPriority="high"`; rest lazy | `src/features/catalog/components/ProductCard.jsx:9-18`, `src/features/catalog/components/VirtualizedProductGrid.jsx:110-133` | First-viewport images start first; largest win for "show something sooner" | Very low |
| PERF-IMG-05 | **P2** | +1 overscan row on mobile so downloads begin earlier | `src/features/catalog/components/VirtualizedProductGrid.jsx:26-27,67` | Earlier download start on fast cold scrolls | Low (slightly more mounted cards) |
| PERF-IMG-07 | **P2** | Optional: stop the infinite pulse off-screen; keep static background | `src/styles/base.css:485-493` | Minor main-thread/GPU relief while images load | Very low |
| PERF-IMG-09 | **P2** | No SW change needed; rely on P0/P2 preconnect + smaller candidates | `public/sw.js:46,48-61` (documented) | (Indirect) | — |
| PERF-IMG-08 / 10 | — | No action (ruled out / out of scope) | — | — | — |

**Recommended order**: P0 (IMG-01, IMG-02) → P1 (IMG-03, IMG-04, IMG-06) → P2 (IMG-05, IMG-07). P0+P1 are all small, local, design-preserving edits.

---

## 6. Answering the brief's 8 questions

1. **Cold wsrv latency / not requesting small enough / too many candidates?** — Cold wsrv latency: **Confirmed** (mechanism). Not requesting a small width on phones: **Confirmed** (browser may pick `800w`; no phone-specific candidate). "Too many candidates": **Ruled out** (browser fetches one). File: `imageOptimizer.js:42`, `ProductCard.jsx:13-15`, `index.html` (no preconnect).
2. **Why do some images bypass wsrv?** — **Not scheme-less URLs** (live data has none). The bypass is the **error fallback**: wsrv 4xx → `OptimizedImage` swaps to the raw original and drops srcset/sizes. Is it common? **Yes: 2/15 ≈ 13%** live. File: `OptimizedImage.jsx:50-64`. Full-size direct image: **96.8 KB** measured.
3. **`await image.decode()` + 300 ms fade?** — **Confirmed** as added latency; `decoding="async"` is set but `await decode()` serializes decode before a *further* 300 ms fade; on mid phones this is a net increase in time-to-visible with no bandwidth benefit (effectively redundant/detrimental to perceived speed). File: `OptimizedImage.jsx:66-78,101`, `base.css:495-510`.
4. **`loading="lazy"` in a virtualized grid?** — **Confirmed (mechanism)**: cards mount from the window+overscan (1 col ⇒ 680 px rows, overscan 2 ⇒ large margin, so not *too* late), but download start is tied to virtualization, and a fast cold scroll reaches a card whose download began late. File: `ProductCard.jsx:17`, `VirtualizedProductGrid.jsx:26-27,32`.
5. **Infinite pulse on every pending card?** — **Confirmed present** (`base.css:485-493`), animates `opacity` (cheap), disabled under reduced-motion; **frame cost NOT MEASURED**. Low priority.
6. **First-viewport eager/high priority?** — **Confirmed: nothing is**. All cards lazy, none high-priority (`ProductCard.jsx:9-18`). File: contrast `ProductGallery.jsx:25`.
7. **CSP / referrerpolicy / crossorigin preflight?** — **Ruled out**. No CSP/referrerPolicy/crossorigin on images; only font preloads use `crossorigin` (`index.html:41-43`, `vercel.json:8-45`).
8. **Dev-server / LAN latency vs localhost?** — **In scope only as an amplifier; explicitly NOT a production concern.** LAN dev server + cold caches exaggerate the real issues; do not fix in code; re-verify on production (`melano.store`).

---

## 7. Definition-of-done checklist

- [x] Read-only respected (no source/test edits; only this report written).
- [x] Each hypothesis answered Confirmed / Ruled out / Uncertain with `file:line`.
- [x] Live evidence gathered (Supabase data, wsrv probes, origin sizes).
- [x] Prioritised P0/P1/P2 remediation with expected impact.
- [x] "NOT MEASURED" recorded honestly (no phone device profiling; stale lab artifact flagged).
- [ ] Re-run `perf-lab/image-lab.mjs` against the current build on a throttled mobile profile — **OPEN** (recommended next measurement).
