# Active Context — Melano

## Current focus (2026-10-15)
- Memory-First bootstrap executed: `memory-bank/` initialized from live codebase inspection (package.json, README, PRODUCT.md, AGENTS.md, vite.config.js, src tree, git log).
- Baseline state: repo on feature-sliced layout; `src/services/` empty and `src/pages/` absent (AGENTS.md stale on those two points); last commit `231ae60 feat(app): launch editorial atelier and secure data`.

## Recent changes (from git log)
- Editorial atelier launch + secure data; dashboard period/activity routing hooks extracted; inventory hook split into composed concern hooks; account profile/address hooks; cart service split; order tracker modal + orders data hook split; analytics service split; admin dashboard data/presentation splits.

## Active decisions
- Source of truth for architecture is live `src/` tree + this memory bank, not stale AGENTS.md service/page paths.
- New data access goes to `src/features/*/services/` or `src/shared/services/`; never `src/services/`.
- New pages wired in `src/app/routes.jsx`; admin screens behind `AdminRoute`.

## Next steps
- Awaiting user task. On next task: ingest this bank (no full-repo rescan), implement minimally per systemPatterns, then sync activeContext + progress.
