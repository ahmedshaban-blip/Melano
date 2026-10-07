# Home page — animation jank: root-cause report

**Complaint.** *"When Home starts, the animations lag when the elements appear."*

**Verdict.** The reveal animations are not what lags. They are healthy. What lags is the
**window they are scheduled inside**: the page's first ~4 seconds are a 2.1–2.9 s long-task
pile-up, and every entrance on the homepage is *gated* behind that window — so the user
watches a stalled splash, then sees the first block animate at ~1.6–2.1 s instead of ~0.75 s.
The reveal animations then play at 54–60 fps.

Measured on the production build (`vite build` → `vite preview`), headless Chromium,
390×844, DPR 3, **CPU 4× throttle**, service workers blocked.

---

## 1. What is actually slow — measured

| Measurement | Value | Note |
|---|---|---|
| Splash first painted | **1.9 –2.0 s** | designed to paint immediately |
| Splash leaves the screen | **3.0 –4.2 s** (median 3.1–4.0 s) | `INTRO_VISIBLE_MS = 500` — the hold is **3–6× its design** |
| Long tasks in that window | 8–9 tasks, **2.1–2.9 s** total; two back-to-back of **1.16 s + 1.08 s** at 1.44 s and 1.64 s | each one is a frozen UI |
| Layout (Chrome `Layout` events) | 19–20 events, **1.5–1.9 s** total, single events up to **1.1 s** with `dirtyObjects == totalObjects` | whole-document relayout |
| `RecalcStyle` | 389–458 events, 0.9–1.2 s; **~2 000 invalidations attributed to `Animation`** | |
| Paint | **1.5 s** total; `#document` 1.08 s over 387 paints; `.pwa-install-banner` **277–410 ms over 377–455 paints** | |
| DOM nodes mounted | 781–789 in essentially one commit | |
| **Hero entrance (`h1`/`p`/CTA slide)** | authored **720 ms** → actual **716–733 ms (×1.00), 54–60 fps**, 3 frames >50 ms | **not a problem** |
| **Scroll-reveal entrances (below the fold)** | **51–56 fps**, p95 33 ms, 2–4 frames >50 ms over a full scroll pass | **not a problem** |
| Forced synchronous layout | **5 reads total** during the whole scroll pass | no thrashing |

So: **the load window is broken, the animations are not.**

---

## 2. Root cause #1 — the splash lengthens itself, and it gates every animation

`src/app/RootLayout.jsx` holds the reveal gate shut while the intro splash is mounted:

```jsx
useEffect(() => {
  if (!isHomeIntroActive) return undefined
  holdRevealGate(INTRO_GATE_HOLD)
  return () => releaseRevealGate(INTRO_GATE_HOLD)
}, [isHomeIntroActive])
```

and `src/utils/revealGate.js` opens the gate only when `transitionComplete && holds.size === 0`.
Every entrance on the homepage (`heroEntrance.js`, `ScrollReveal`, `RevealGrid`) reads that gate.

`src/components/common/MelanoHomeIntro.jsx` hides itself with a timer that **starts when the
component mounts**:

```js
const hideTimer = window.setTimeout(() => setIsVisible(false),
  reduceMotion ? REDUCED_MOTION_VISIBLE_MS : INTRO_VISIBLE_MS)   // = 500
```

Three compounding effects:

1. **The splash's timer starts only after the hero route chunk resolves.** The home route is
   lazy (`src/app/routes.jsx`: `{ path: '/', lazy: lazyRoute(() => import('...HomePage.jsx')) }`)
   and there is no Suspense fallback, so the first paint has to wait for that module. Measured:
   the hero `<h1>` appears in the *same* observation as the splash itself (~1.9 s), and the
   splash then leaves ~1.2–1.4 s later — i.e. `hold = mount + 500 ms + starvation`.
2. **The 500 ms hold is inflated by a saturated main thread.** A `setTimeout(500)` cannot fire
   while a 1.16 s task owns the thread; the measured hold is 1.2–2.7 s.
3. **The gate then opens on a starved frame.** The hero's first animated frame is written at
   **3.30 s**, not at 0.75 s, and the reveal burst for the whole page is compressed into the
   same busy window.

That is the "lag when the animations start": the user experiences the freeze, and the first
appearance is what they are waiting for.

---

## 3. Root cause #2 — render-blocking webfonts

`index.html` requests **six families in one render-blocking stylesheet**
(IBM Plex Sans Arabic, Tajawal, Playfair Display, Inter, Noto Sans Arabic, Material Symbols
Outlined).

Chrome's own invalidation tracking names the consequence:

```
-- LayoutInvalidationTracking reasons --
  x  725  Fonts changed        nodes: HTML class='material-symbols-pending' | BODY | DIV id='root' | DIV
  x  584  Added to layout      nodes: HTML | BODY | DIV id='root'
  x   12  Size changed         nodes: IMG class='product-card__image'
```

`Fonts changed` is the **top** invalidation reason, and the first `Layout` event is a
**whole-document relayout** (`dirtyObjects=175 totalObjects=175`, **1000.3 ms** at 1.47 s),
followed by more near-full ones (`228/228`, `366/573`). `material-symbols-pending` is the
`<html>` class the inline script in `index.html` toggles on `document.fonts.load(...)`, so the
icon-font swap is landing on the busiest frames.

**Causal A/B (single consolidated run, 4 reps, interleaved):**

| Variant | splash leaves at (median) | Δ vs baseline |
|---|---|---|
| baseline | 3 928 ms | — |
| **Google Fonts blocked** | **2 739 ms** | **−1 189 ms** |
| PWA banner hidden | 3 361 ms | −567 ms |
| Supabase blocked | 3 461 ms | −467 ms |

Blocking the fonts also removed **all** `Fonts changed` invalidations (x725 → x0) and cut the
worst relayout (1.17 s → 0.64 s) and worst frame (1.17 s → 0.83 s).

---

## 4. Root cause #3 — the Supabase product round-trip runs inside the mount

`HomePage.jsx` fetches product rows on mount (`activeProductRows` / `productCardFromRow`, plus
formatting per card — `formatCurrency` appeared as 155 ms of *self* time in the dev-mode CPU
profile). Blocking `*.supabase.co` cut the splash exit by **−467 ms**.

The cost is not the network round-trip itself — it is that **the state update lands on the main
thread during the entrance**. Two controls prove it:

* Blocking Supabase → `products = 0` → splash exit **−200 ms** *and* worst frame **−570 ms**.
* Blocking `/images/**` (the largest bytes on the page) → **no change at all**.

So the driver is "the grid renders after the fetch, in the middle of the entrance", not
"the page loads too much data".

---

## 5. Root cause #4 — the PWA install banner paints over the hero, forever

The banner is **visible on screen while the hero animates** (verified by screenshot at
t≈2.4 s: the dark install banner sits over the hero, `pwa-visible`, install button pulsing).
It has a permanent `0.5s transform + 0.4s opacity` transition and two **infinite** animations:

```css
/* pwa-banner.css */
.pwa-logo-container { background-size: 200% 200%; animation: metallicShimmer 6s infinite linear; }
.pwa-btn-install    { animation: roseGlow 3s infinite ease-in-out; }   /* animates box-shadow */
@keyframes roseGlow { 50% { box-shadow: 0 4px 20px rgba(210,121,175,.55), 0 0 10px rgba(...) } }
```

`box-shadow` and `background-position` are **paint**, not compositor properties. Because the
banner is `position: fixed` over the viewport, every one of those frames repaints a chunk of the
screen — measured **277–410 ms of Paint over 377–455 paint events attributed to that single
`div`**, during exactly the window the entrance animations are fighting for.

Causal A/B: hiding the banner cut the splash exit by **−567 ms**, and `pwa-banner.css` has
already opted other banner animations out with `animation-play-state: paused` when the banner is
off-screen — these two were left running.

---

## 6. Root cause #5 — a full-document relayout is triggered repeatedly

Layout cost is disproportionate: **1.5–1.9 s** of Layout for a 789-node page, with single
events of 270–1100 ms whose `dirtyObjects` equals `totalObjects` (175/175, 228/228, 366/573).
The named reasons are `Fonts changed` (x611–725) and `Added to layout` (x584). Chrome counts
930 `IntersectionObserver::computeIntersections` calls (138 ms) — the reveal system's observers
are live while the document keeps being re-laid-out underneath them.

---

## 7. Contributions that are real but secondary

* **Marquee**: `.home-brands div` carries the page's only permanent `will-change: transform`
  and a `requestAnimationFrame` loop writing `transform` every frame (33 writes in the trace).
  Correct per the false assumption that `translateX` + `will-change` is free — it is
  compositor-friendly, but a synthetic `translateX` is exactly what previously made
  `IntersectionObserver` report a stale root realm. Low measurable impact (−135 ms in one
  trace when the section is removed), but it contradicts the stylesheet's own stated doctrine.
* **Two full-viewport paint layers under the animated hero**: `.home-hero__overlay` and
  `.home-hero__gold-bloom` (`inset: -30%`, animated `scale` over a radial gradient) — a fresh
  raster potential on every frame of the hero entrance. Not measurable at 4× CPU with the
  instruments used here (the `no-decor` variant was noise), so ranked last. Desktop-only
  parallax compounds it.
* **The batched reveal burst**: the reveal engine starts up to **9 distinct elements' reveals in
  one 200 ms window** (8–9 elements per bucket across ~2 s), and 4 elements begin within 300 ms
  of each other at the bottom of the page. Framer handles the *style* side well (24
  `Element.animate` calls, all `opacity`), but `transform` is eased **in JS on the main thread**
  — **~1 000 inline-style writes for 22 revealed elements**, which is the one place the reveal
  system itself spends main-thread time.

---

## 8. What is *not* the cause (so nobody chases it)

* The hero entrance animation: 716–733 ms for an authored 720 ms, 54–60 fps.
* The scroll-reveal entrances: 51–56 fps, p95 33 ms, 2–4 slow frames per full scroll pass.
* Forced synchronous layout: 5 reads in the entire scroll pass; no thrashing.
* Images: blocking `/images/**` changed nothing measurable.
* `revealGate`/: the gate logic is sound — it is *who holds it* and *when the hold is released*
  that costs the time, not the store.
* `Transition: all`, permanent `will-change` on cards, and `backdrop-filter` on card buttons have
  already been removed by earlier work; what remains (above) is what was left behind.

---

## 9. Fix order (highest measured return first)

1. **Load only the fonts the first screen needs.** Two Arabic families for body/heading plus
   Material Symbols, `display=swap`, with the subsets actually used; keep Playfair/Inter out of
   the render-blocking critical path (`preload` + async, or drop the ones the storefront does not
   render). *Measured: −1 189 ms to first appearance, −725 whole-document relayouts.*
2. **Stop the splash's timer from starting after the route chunk.** Make the intro's hide timer
   start on first paint of the shell (or drive the intro from a CSS animation with a fixed
   duration that starts at first paint), and/or preload the `HomePage` chunk
   (`<link rel="modulepreload">`) so the route module resolves before the shell paints.
   *Measured: 1.2–2.9 s of pre-hold before the timer even begins.*
3. **Move the Supabase read out of the mount path** — start it before the outlet renders, or
   render the grid skeleton statically and let the data land after the entrance window.
   *Measured: −467 ms to first appearance, −570 ms worst frame.*
4. **Stop the PWA banner from painting while it is on screen over the hero.** Replace
   `roseGlow` (animated `box-shadow`) and `metallicShimmer` (animated `background-position`)
   with a pre-baked static style, or mark both with `animation-play-state: paused` until the
   banner is interacted with. *Measured: −567 ms to first appearance, −300 ms of Paint.*
5. **Don't let the reveal system start its whole schedule inside the starved frame** — defer the
   first reveal batch by one long-task-free frame, and cap how many elements start in the same
   frame (the burst is currently 8–9).
6. Secondary: release the marquee's permanent `will-change` layer; move `gold-bloom`/`overlay`
   painting off the hero's entrance frames (e.g. pause `gold-bloom` until after the gate opens,
   which `.home-hero--paused` already does for off-screen); keep reveals transform-only but let
   `transform` join the compositor where it is safe.

---

## 10. Method, and how to reproduce

Harnesses live in `perf-lab/` (they never modify the app; they inject CSS/route blocks and
measure the browser):

| File | Purpose |
|---|---|
| `perf-lab/splash-lab.mjs` | splash timeline + variants, interleaved reps (`REPS=4`) |
| `perf-lab/hero-lab.mjs` | the hero entrance itself: per-element style-write timeline, frames during the slide |
| `perf-lab/invalidation-lab.mjs` | raw Chrome trace → Layout/Paint/Raster totals + `LayoutInvalidationTracking` reasons |
| `perf-lab/attrib-lab.mjs` | forced-layout attribution + `Element.animate` (compositor) vs JS-eased transform |
| `perf-lab/clean-lab.mjs` | CDP-only ground truth (no page-side instrumentation) |
| `perf-lab/ab-lab.mjs` / `ab-load.mjs` | scroll-phase and load-phase A/B |

```powershell
npx vite build
npx vite preview --host 127.0.0.1 --port 4174 --strictPort   # keep running
$env:LAB_URL='http://127.0.0.1:4174'
node perf-lab/hero-lab.mjs 4
$env:REPS='4'; node perf-lab/splash-lab.mjs baseline no-fonts no-supabase no-banner
node perf-lab/invalidation-lab.mjs ab 4 baseline
```

**Caveats.** Headless Chromium with a synthetic 4× CPU throttle; service workers blocked so
every run is cold; absolute milliseconds will differ from a real phone, but the *ordering and
the Δ values* are what the ranking rests on. Numbers are medians of 3–5 reps per variant. The
splash-vs-variant comparison is a single consolidated run (one artifact,
`perf-lab/out/splash-lab.json`) because earlier ad-hoc runs were not persisted consistently.
