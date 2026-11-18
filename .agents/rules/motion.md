---
paths:
  - "src/features/storefront/**/*.jsx"
  - "src/features/storefront/**/*.js"
  - "src/styles/**/*.css"
---

# Motion Rules (Framer Motion + nested CSS)

## Conventions
- Animate compositor-friendly properties only: `opacity` and `translate`. Avoid `scale` on large entrance reveals — it re-rasters the whole subtree every frame.
- Keep the visual direction: same side, similar distance, same feel ("same look, just smooth").

## Patterns
- Preferred: `x`/`y` started and ended with plain units (`32vw` → `0vw`). `HERO_SLIDE_X` must stay a plain numeric length.
- Anti-pattern: a CSS maths function (`min()`, `max()`, `clamp()`) as a tween endpoint — Framer cannot tween it and the element freezes (L4).
- Anti-pattern: hand-rolling `will-change` for an element Framer Motion animates; Framer v12's `WillChangeMotionValue` already promotes and releases the layer (L6).
- Anti-pattern: centring an animated box with a `transform`; Framer writes inline `transform` and clobbers it (L5).
- Anti-pattern: a large-blur `text-shadow` or full-viewport `filter` on a moving layer — hold it off during the move, restore on settle.
- Anti-pattern: `content-visibility: auto` on a section that contains images (L7).

## Commands
- Verify: `npx vitest run` (motion guards), `npx eslint` on touched files; then confirm on a physical phone (L9).

See `memory-bank/lessons.md` L4–L7, L9.
