# Progress — Melano

## Working features (verified from README/PRODUCT/codebase)
- [x] Storefront discovery (home/collection/search/offers/product details), cart, wishlist, account, checkout (shipping/payment + `payment_method`), order tracker (4-stage stepper, re-order, WhatsApp, financials)
- [x] Auth (Google via Supabase), protected account/checkout/admin routes
- [x] Admin inventory CRUD + pricing/discounts + xlsx import/export
- [x] Admin orders + Command Palette (Ctrl+K) reactive open + financial breakdown from settings
- [x] Availability requests (auth RPC, consent, EG normalization, dedupe, rate limit, admin tab with WhatsApp/call/notes/product-link/lifecycle, realtime link, 90-day cleanup)
- [x] Admin analytics (period-filtered operational insight) + realtime notifications (low-stock/requests, browser permission)
- [x] SEO per-page metadata + sitemap generation in build + PWA assets
- [x] Vitest colocated tests + Playwright e2e scaffolding

## In progress
- [ ] Memory-bank bootstrapped; no pending user task yet.

## Backlog / known issues
- [ ] AGENTS.md stale: references `src/services/` (empty), `src/pages/...` (absent), `src/data/` — needs update to feature-sliced paths.
- [ ] Confirm `src/services/` empty dir intent (remove vs. keep as placeholder).
- [ ] `.clinerules` generated for cross-tool memory adherence (this bootstrap).

## Milestones
- 2026-10-15: Memory bank initialized (6 files) + `.clinerules` written.
