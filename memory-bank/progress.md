# Progress — Melano

## Working features (verified from README/PRODUCT/codebase)
- [x] Storefront discovery (home/collection/search/offers/product details), cart, wishlist, account, checkout (shipping/payment + `payment_method`), order tracker (4-stage stepper, re-order, WhatsApp, financials)
- [x] Auth (Google via Supabase), protected account/checkout/admin routes
- [x] Admin inventory CRUD + pricing/discounts + xlsx import/export
- [x] Admin orders + Command Palette (Ctrl+K) reactive open + financial breakdown from settings
- [x] Availability requests (auth RPC, consent, EG normalization, dedupe, rate limit, admin tab with WhatsApp/call/notes/product-link/lifecycle, realtime link, 90-day cleanup)
- [x] Admin analytics (period-filtered operational insight) + realtime notifications (low-stock/requests, browser permission)
- [x] Admin image-audit page (finds product images that will not display)
- [x] SEO per-page metadata + sitemap generation in build + PWA assets
- [x] Vitest colocated tests + Playwright e2e scaffolding
- [x] Repo-wide 80-line decomposition (all features, styles, shared/app layers)

## In progress
- [x] Memory bank bootstrapped (2026-10-15); `lessons.md` curated + `AGENTS.md` paths corrected (2026-11-18).
- [ ] Real-device confirmation of mobile motion smoothness and product-image speed.

## Backlog / known issues
- [x] AGENTS.md stale paths (`src/services/`, `src/pages/`, `src/data/`, admin/order/notification paths) — corrected 2026-11-18.
- [x] Image #8 (`taypharmacies.com`, ~256 KB PNG): uploads are now downscaled to WebP; the existing asset still needs one re-upload to benefit.
- [ ] Collection payload still ~2.2 MB on mobile: the wsrv proxy is deliberately OFF (`.env` `VITE_IMAGE_PROXY=off`) because some Egyptian ISP networks cannot reach wsrv.nl. Decision pending.
- [ ] Confirm intent of the empty `src/services/` directory (remove vs. keep as placeholder).
- [ ] agentmemory MCP server (localhost:3111) is not running; memory saves fall back to a local file the server does not read.

## Milestones
- 2026-10-15: Memory bank initialized (6 files) + `.clinerules` written.
- 2026-11-18: 80-line decomposition refactor; motion/image rounds 1–5b; `lessons.md` + `.agents/rules/` added; `AGENTS.md` paths corrected.
- 2026-11-19: Round 6 — product images compressed on upload; collection grid fixed to 2 columns on phones.
