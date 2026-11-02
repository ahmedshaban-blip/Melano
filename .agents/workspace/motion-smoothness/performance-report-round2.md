# Performance Audit ROUND 2 — hero entrance jank after round 1 (`motion-smoothness`)

Read-only static audit. No source or test file was edited. This file is the only artifact written.

## 0. Executive summary
- **Subject**: `.home-hero__content` and its children (`h1`, `p`, `.home-hero__cta`) still drop frames on a
  real mid-range phone during the entrance, after round 1 shortened the slide (`100vw` -> `32vw`), shortened
  the duration (`1s` -> `0.72s`) and removed `scale` from other reveals.
- **Verdict**: **FAIL (still High-severity)**. Two independent costs remain, both inside the moving subtree or
  on the full-viewport plate directly behind it.
- **Confirmed root causes** (ranked):
  1. **PERF-R2-01 (High)** — a **40px-blur `text-shadow` on the 57px h1** is re-rastered on the moving layer.
     `src/styles/utilities.css:4910` -> `src/styles/tokens.css:57`.
  2. **PERF-R2-02 (High)** — the panel is **absolutely positioned and stretched to the full hero height
     (741px vs 625px content)** by the round-1 mobile rule, so every frame blends a ~full-screen
     semi-transparent box plus its 64px-blur `box-shadow` and 1px gold border.
     `src/styles/editorial-atelier.css:490-506` (esp. `top:0; bottom:0; margin-block:auto`).
  3. **PERF-R2-03 (Medium-High)** — **`filter: saturate(0.94) contrast(0.96)` + `opacity: 0.58` on the
     full-viewport `.home-hero>picture`** (`src/styles/editorial-atelier.css:22-25`), sitting directly
     under the moving panel, forces the compositor to keep a filtered full-viewport plate and re-blend it
     with the moving layer above.
- **Ruled out**: `backdrop-filter` on the hero stack; `contain: paint` / `overflow: hidden` as a moving-clip
  cost (they are the cheap option here); the `home-gold-bloom` keyframe as a raster competitor (translate +
  opacity only), though it still overlaps the entrance window; `will-change` (none is present and none should
  be added).
- **Frame timing**: **NOT MEASURED.** The in-app browser tab is backgrounded/throttled, so `rAF` is suspended
  and the entrance cannot be traced. All findings below are static/computed-style reasoning, not a captured
  timeline. Do not read any number here as a measured frame time.

## 1. What actually runs during the entrance (state of facts)

- `heroEntrance.js:79-93`: three separate `motion.*` elements.
  - `h1` — `x: 32vw -> 0vw`, no opacity (`heroEntrance.js:33, 80-83`).
  - `p` — `x: 32vw -> 0vw` **and** `opacity: 0 -> 1` (`heroEntrance.js:70-71, 84-87`).
  - `.home-hero__cta` — `x` **and** `opacity` (`heroEntrance.js:89-92`).
  - Stagger `0.09s`, duration `0.72s`, so the window is ~0.90s total, all three overlapping.
- Framer Motion v12 promotes *each* `motion.*` element that is mid-transform to its own compositor layer and
  releases it on settle (`CinematicHero.jsx:68-76`). That is **three** independently promoted layers inside
  one panel, all translating on the same frames.
- The plate behind them (`CinematicHero.jsx:39-43, 51`) writes a constant `scale: 1.06` (`CinematicHero.jsx:26`),
  plus, when parallax is enabled, `y`/`x` motion values driven by scroll and springs (`CinematicHero.jsx:47-51`).
- The parent `.home-hero` is `position: relative; overflow: hidden; contain: paint` (`utilities.css:4811-4822`).

## 2. Cause-by-cause verdict

### 2.1 — Cause 1: 40px-blur `text-shadow` on the 57px `h1` — **CONFIRMED (High)**
- Definition: `src/styles/utilities.css:4903-4912`, `text-shadow: var(--text-heading-shadow-strong)` at
  **line 4910**.
- Token: `src/styles/tokens.css:57` — `--text-heading-shadow-strong: 0 0.875rem 2.5rem rgba(210, 121, 175, 0.14)`
  → a **40px blur, 14px offset, pink** shadow behind a 57.2px heading (computed style confirms the 57px size
  at the 381px viewport).
- Why it costs on the moving frames: text shadows are painted into the element's own raster. On a compositor-
  promoted layer the shadow blob (blur radius 40px, roughly 2x the cap height in spread) is part of the
  layer's backing texture. On many mobile compositors a large-blur shadow on a promoted layer is re-rastered
  when the layer is created/resized, and — worse — the `32vw` translate means the shadow's invalidation rect
  is ~176px wide plus 40px blur every frame, so the paint region is far larger than the glyphs.
  This is the single biggest *per-frame raster* cost that is unique to the hero and NOT shared by the other
  reveals round 1 already smoothed (the other headings lost their `scale`; this one still has a 40px blur
  painted onto a moving layer).
- **Cheapest same-look fix**: keep the shadow, remove it *while moving*. Either
  (a) shrink to a tight shadow during the entrance and restore on settle, or (b) — preferred, zero JS —
  drop the shadow's blur and keep the tint as a light offset shadow, or (c) remove `text-shadow` from the
  `h1` and move the same soft glow to a `::before` pseudo that is NOT inside the moving layer. Option (c)
  is the truest "same look, just smooth": the glow stays, the moving layer has no blur to re-raster.
  Minimum viable: `text-shadow: none` on `.home-hero__content h1` for the duration, restored after settle
  via a `.home-hero--settled` class (the same `--entered` pattern already used for the bloom at
  `utilities.css:4871`).

### 2.2 — Cause 2: `opacity` fade on `p` and `.home-hero__cta` — **CONFIRMED but NOT the top cost (Medium)**
- Authored: `heroEntrance.js:70-71` (`hidden = { opacity: 0, ... }`, `shown = { opacity: 1, ... }`) applied to
  `body` (`:84-87`) and `cta` (`:89-92`).
- Why it costs: an opacity animation on a promoted layer is compositor-only and normally cheap, **but** these
  two layers sit directly above a full-viewport *filtered, 58%-opaque* plate (Cause 3) and a full-height
  82%-opaque panel (Cause 4). Every frame of the fade forces the compositor to re-blend that moving alpha over
  the already-busy plate. On a mid-range GPU the blend is per-frame but the source textures are large.
- Crucially, the heading already proves the pattern: it carries **no opacity at all** and still reads as
  arriving, because `.home-hero` clips the start (`heroEntrance.js:74-79`). The body and CTA could do the
  same.
- **Cheapest same-look fix**: make `body` and `cta` **transform-only** (drop the `opacity` key entirely, keep
  `x: 32vw -> 0`), exactly as the heading does. The clip still hides the clipped start, so the arrival reads
  the same. This removes the per-frame alpha blend for two of the three layers. NOTE: this is a *behaviour*
  change, not just CSS — but the look at rest is identical (`opacity: 1`), and it removes a measured-in-logic
  cost. If the owner wants to keep the fade for art direction, then instead keep the fade ONLY on `cta`
  (small area) and drop it on `p`.

### 2.3 — Cause 3: `filter: saturate(0.94) contrast(0.96)` + `opacity: 0.58` on `.home-hero>picture` — **CONFIRMED (Medium-High)**
- `src/styles/editorial-atelier.css:22-25`. Computed values confirm `filter: saturate(0.94) contrast(0.96)`
  and `opacity: 0.58` on a 364x741 full-viewport plate.
- Why it costs: a CSS `filter` that is not a pure `blur`/`brightness` on a static layer can be rastered once
  — **if the layer never moves**. Here the plate carries `scale: 1.06` (`CinematicHero.jsx:26`) AND, with
  parallax enabled, live scroll/spring `y`/`x` (`CinematicHero.jsx:47-51`). A moving filtered layer means the
  filter result is re-rastered at the new raster scale/offset where the compositor cannot reuse the texture;
  combined with `opacity: 0.58` it also stays in the blend stack under the moving panel.
- **Cheapest same-look fix (preferred)**: **bake the filter into the asset.** `saturate(0.94) contrast(0.96)`
  is an almost imperceptible nudge; producing a pre-adjusted `hero_pink_cosmetics.{webp,avif}` (or a single
  pre-multiplied plate) and deleting the CSS `filter` removes a full-viewport filter entirely, at zero visual
  cost. Second-best: drop the `filter` to `filter: none` only while the entrance is playing and restore it on
  settle. Do NOT replace it with `will-change` (see §5).

### 2.4 — Cause 4: `contain: paint` + `overflow: hidden` on `.home-hero` — **RULED OUT (they help)**
- `src/styles/utilities.css:4811-4822` (`overflow: hidden` at 4818, `contain: paint` at 4821).
- `overflow: hidden` on the hero is what makes the clipped `32vw` start work at all
  (`heroEntrance.js:30-32`). `contain: paint` bounds the gold-bloom invalidation rect to the hero box
  (`utilities.css:4820`). Removing either would *increase* painted area, not reduce it. The clip is recomputed
  when the *clipped content* changes, but the moving layer is compositor-translated, so the clip edges do not
  move per frame. **Keep both.** (Round-1's report flagged this as PERF-02; the measured behaviour does not
  support it as a per-frame cost.)
- ONE caveat: because `contain: paint` clips at the *padding box* of `.home-hero`, the panel's 64px-blur
  `box-shadow` (`editorial-atelier.css:44`) is clipped at the hero edges — harmless, and not a jank source.

### 2.5 — Cause 5: panel stretched to full hero height (the round-1 defect) — **CONFIRMED (High, ties Cause 2)**
- `src/styles/editorial-atelier.css:490-506`. The ≤900px block sets `left`/`right` + `width: auto`
  (`:491-493`), then `top: 0; bottom: 0; margin-block: auto; transform: none` (`:502-505`).
- `.home-container` normally sets `width: min(calc(100% - margins), 1792px)` and `margin-inline: auto`
  (`utilities.css:4465-4468`), overridden on mobile to `width: calc(100% - margins)` (`utilities.css:6176-6179`).
  The editorial rule wins because `editorial-atelier.css` is imported **after** `utilities.css`
  (`src/main.jsx:15-16`). With `left`+`right`+`width:auto` the box is already full width, and the
  `top:0; bottom:0` over-constrains an absolutely-positioned auto-height box, so the block stretches to the
  full 741px hero height instead of its 625px content height.
- Consequence: the panel paints/blends a **~full-screen, 82%-opaque `rgba(255,251,252,0.82)` rectangle with a
  64px-blur `box-shadow` and a gold border** on every frame of the move, instead of a 625px box — ~19% more
  painted area, all of it semi-transparent and therefore blended.
- **Cheapest same-look fix**: size to content and centre without stretching. Replace `top:0; bottom:0;
  margin-block:auto` with a content-sized box vertically centred **without a transform Framer can clobber**.
  Options: (a) `height: fit-content; top: 50%;` and centre with `translate: 0 -50%` written as a *separate*
  `translate` property (Framer writes `transform`, so `translate` survives) — but verify Framer does not set
  `translate`; or (b) simplest and safest: keep the parent `.home-hero` flex `align-items: center`
  (`utilities.css:4813-4814`) and make the panel `position: relative` on mobile (drop `position: absolute`
  entirely under ≤900px), letting the flex parent centre it. This keeps width (`left/right` no longer needed)
  and removes both the stretch and the transform. Verify against the `HomePage.motion.test.jsx` assertions
  that the box settles with `transform: none` (`HomePage.motion.test.jsx:476`) — `position: relative` satisfies
  that trivially.

### 2.6 — Cause 6: `backdrop-filter` anywhere on the hero stack — **RULED OUT**
- Grep across `src/styles/`: the only remaining `backdrop-filter` rules are in `pwa-banner.css:235-236, 263-264`
  and `variants.css:63` — none on `.home-hero`, `> picture`, `.home-hero__overlay`, `.home-hero__content`, or
  the CTA. The promo banner's blur was already removed (guarded by
  `utilities.performance.test.js:53-57`). The hero has **no** backdrop-filter. Confirmed absent.

### 2.7 — Cause 7: three promoted layers (h1/p/cta) vs one layer for the panel — **CONFIRMED (Medium)**
- Each `motion.*` child in `CinematicHero.jsx:144-154` animates independently, and Framer v12 promotes each
  one that is mid-transform (`CinematicHero.jsx:68-76`). The stagger (`heroEntrance.js:68`) means all three
  layers are simultaneously active for most of the window.
- Three promoted layers each carrying a composited texture, all blending over the busy plate, is strictly more
  texture memory and more blend work than one promoted panel + compositor-internal children.
- **Cheapest same-look fix**: animate **one** wrapper (the panel itself, or a single `motion.div` inside it)
  with the `x` slide, and let the h1/p/cta move as ordinary children of that one promoted layer. The stagger
  can be preserved with per-child CSS delay if the owner insists; but the simplest "same look" is one slide
  for the block (the round-1 look already reads as one block arriving — `heroEntrance.js:5-11` says as much).

### 2.8 — Cause 8: `home-gold-bloom` in the same window — **CONFIRMED overlap, but LOW cost (Uncertain-to-Low)**
- `utilities.css:4851-4873`: the bloom starts when `.home-hero--entered` is set (`CinematicHero.jsx:106`),
  which is the entrance window. Keyframes are **translate3d + opacity only** (`utilities.css:5462-5472`) — no
  `scale` — so it is compositor-only and cheap.
- It is **not** the primary cost. However, it *is* a second always-running composited animation competing for
  the same frames, and its `opacity 0.5 -> 1` blend over the plate adds a per-frame blend. If the frame budget
  is still tight after P0/P1, suspending the bloom for the entrance window (start it on `--settled` instead of
  `--entered`) is a free win with no visible change to the entrance.

## 3. `will-change` policy
- **Do not add a permanent `will-change` anywhere in the hero stack.** `utilities.performance.test.js:47-51`
  forbids it on `.home-hero>picture` specifically, and `utilities.css:4834-4841, 5219-5232` documents why the
  previous permanent hints were removed (a never-released full-viewport layer exhausts mobile GPU memory).
- Framer Motion v12 already writes `will-change: transform` for the duration of a transform animation and
  resets it on completion (`CinematicHero.jsx:68-76`). That is the correct, self-releasing policy. The
  round-2 fix must not regress this; a hand-rolled hint whose release depends on `onAnimationComplete` risks
  leaking a hero-sized layer on a backgrounded tab — the exact failure the code comments warn about.
- If a transform-only "arrival" for `p`/`cta` is adopted (§2.2), Framer still promotes them for the duration —
  that is fine; the win is removing the *alpha blend*, not the layer.

## 4. Prioritised remediation plan (P0 / P1 / P2)

| Pri | ID | Change (minimal) | Exact location | Expected impact | Look preserved? |
| :-- | :-- | :-- | :-- | :-- | :-- |
| **P0** | R2-A | Remove/replace the 40px-blur `text-shadow` on the `h1` **during the move** (or move the glow to a non-moving `::before`). Cheapest: `text-shadow: none` while animating, restore via a `--settled` class. | `src/styles/utilities.css:4910` (+ token `src/styles/tokens.css:57`) | Highest single raster win: removes a large-blur shadow re-raster from the most-promoted, most-visible layer. | Yes — glow restored at rest; during a 0.72s move a 0.14-alpha pink blur is imperceptible. |
| **P0** | R2-B | Size the panel to its content instead of stretching to the hero. On ≤900px make the panel `position: relative` and let the flex parent centre it; or use `height: fit-content` + a centring method Framer cannot clobber. | `src/styles/editorial-atelier.css:490-506` | Removes ~19% of painted area on every frame, and the extra area is semi-transparent (blended). | Yes — panel is the same box, just not stretched; vertical centring unchanged. |
| **P1** | R2-C | Bake `saturate(0.94) contrast(0.96)` into the hero asset and delete the CSS `filter` on `.home-hero>picture`. | `src/styles/editorial-atelier.css:22-25` (+ asset regen) | Removes a full-viewport moving filtered plate from the compositor/blend stack. | Yes — filter is a near-imperceptible nudge; baking is exactly equivalent. |
| **P1** | R2-D | Make the `p` arrival **transform-only** (drop `opacity` from `hidden`/`shown` for `body`; keep it, if at all, only on the small CTA). The `overflow: hidden` clip already hides the start. | `src/features/storefront/pages/heroEntrance.js:70-71, 84-87` | Removes per-frame alpha blending of a text block over the busy plate. | Mostly — rest state identical; start is clipped rather than faded. Confirm with owner; if fade must stay on `p`, apply only to `cta`. |
| **P1** | R2-E | Collapse the three independently promoted child layers into **one** promoted panel layer (slide the panel, children ride along). | `src/features/storefront/components/home/CinematicHero.jsx:144-154` (+ `heroEntrance.js`) | Fewer promoted textures and blends per frame. | Yes — already reads as one block arriving. |
| **P2** | R2-F | Start `home-gold-bloom` on settle instead of on the entrance window. | `src/styles/utilities.css:4871-4873` (+ `CinematicHero.jsx:106`) | Removes one competing composited animation/blend from the entrance frames. | Yes — 7s infinite alternate; a ~0.9s start delay is invisible. |

**Suggested order**: R2-A and R2-B together (both are shadows/size on the same moving box), re-test on the
phone; then R2-C; then R2-D/E if any stutter remains; R2-F only if still tight.

## 5. Cost/benefit closing note
- The round-1 changes attacked *distance* and *duration* — they reduced how far the box travels and for how
  long. Neither addresses *per-frame work per unit of travel*. Round 2 must reduce the work per frame:
  - **raster**: kill the 40px shadow (R2-A) and the full-viewport filter (R2-C);
  - **blend area**: size the panel to content (R2-B);
  - **blend count**: drop the `p`/`cta` alpha (R2-D) and collapse to one layer (R2-E).
- **Honesty**: no frame timing was captured — the browser tab is backgrounded so `rAF` is suspended; every
  ranking above is static/computed-style reasoning, not a measured timeline. **Frame timing: NOT MEASURED.**
