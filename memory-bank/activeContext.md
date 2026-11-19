# Active Context — Melano

## Current focus (2026-11-19)
- Repo-wide 80-line decomposition refactor landed across all features, styles, and shared/app layers (commits `b913568`…`a96d10b`, `4f643c4`).
- Storefront motion-smoothness + product-image performance work landed over rounds 1–6 (artifacts in `.agents/workspace/motion-smoothness/`).
- Self-improving-agent pass: curated `memory-bank/lessons.md`, added scoped rules under `.agents/rules/`, and corrected the stale file paths in `AGENTS.md`.

## Recent changes (from git log)
- Editorial atelier launch + secure data; dashboard/analytics/admin splits; inventory + account + cart + orders service and hook splits.
- Motion/perf: hero slide `100vw`→`32vw`, duration `1s`→`0.72s`, no `scale` in large reveals; service worker prod-only + `CACHE_NAME` v3; h1 text-shadow held off during the entrance; mobile hero panel content-sized; product-image pipeline (Photon unwrap, preconnect, corrected `sizes`, eager first row); `content-visibility` removed from image sections; `'use no memo'` on virtualizers.
- Round 6: product images are downscaled + re-encoded to WebP on upload (new `productImageCompress.js`); the collection grid now renders **2 columns on phones** (was effectively 4-up with half-filled skeleton slots).
- Admin: image-audit page that finds non-displaying product images; toast lifecycle + stock-ceiling reporting.

## Active decisions
- Source of truth for architecture is the live `src/` tree + this memory bank. (AGENTS.md paths were stale and are now corrected.)
- New data access goes to `src/features/*/services/` or `src/shared/services/`; never `src/services/` (empty dir, not used). There is no `src/pages/` and no `src/data/`.
- New pages wired in `src/app/routes.jsx`; admin screens behind `src/app/routes/guards/AdminRoute.jsx`.
- React Compiler is on: components wrapping a library that owns its own render scheduling carry `'use no memo'`.

## Known pitfalls
- Read `memory-bank/lessons.md` (L1–L11) and the scoped rules in `.agents/rules/*.md` before touching motion, images, PWA, or virtualized lists.

## Next steps
- Awaiting user task. On next task: ingest this bank (no full-repo rescan), implement minimally per `systemPatterns.md`, then sync `activeContext.md` + `progress.md`.
