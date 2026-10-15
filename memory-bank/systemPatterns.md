# System Patterns — Melano

## Architecture (actual, verified 2026-10-15)
Feature-sliced React + Supabase:
- `src/main.jsx` → `src/app/App.jsx` → `src/app/routes.jsx` (+ `src/app/routes/guards/`, `src/app/routes/storefront/`)
- `src/app/layouts/` (admin, storefront), `src/app/providers/` (AuthAction), `src/app/hooks/`, `src/app/use-cases/`
- `src/features/{account,admin,auth,availability,cart,catalog,checkout,orders,search,storefront,wishlist}/` each with `pages/ components/ hooks/ services/`
- `src/features/admin/{analytics,dashboard,inventory,clients,search-insights,notifications,components}`
- `src/components/{account,admin,auth,common,layout,product}` (legacy shared; prefer `src/components/common/` + `src/shared/ui/`)
- `src/shared/{services,hooks,utils,constants,types}` — e.g. `settingsService.js`
- `src/context/` (Cart, AdminRealtime), `src/hooks/` (`useSeo.js`), `src/lib/`, `src/utils/` (`browserNotification.js`), `src/styles/` (tokens/base/utilities, native nested CSS)
- NOTE: `src/services/` is empty (stale AGENTS.md reference). `src/pages/` does not exist. Put data access in feature `services/`, not `src/services/`.

## Key patterns
- Service-layer business rules; pages compose view state + interaction only.
- Order financials: centralized calc + `fetchOrderFinancialSettings()` (`settings` table `shipping_fee`, `cod_fee`); store `payment_method` (`cash`|`wallet`); keep `المجموع الفرعي/الشحن/رسوم الدفع عند الاستلام/خصم العروض/الإجمالي/طريقة الدفع` identical in `OrderTrackerModal`, `OrderDrawerModal`, `AdminOrderDetailsModal`.
- Availability: `productAvailabilityService` + `product_availability_requests` table, auth RPC, admin-only management, consent timestamp, normalized `20xxxxxxxxxx`, duplicate-open rule, 2-per-phone/24h, 90-day closed deletion.
- Storefront zero-result flow lives in search results page (catalog-no-match only); admin ops in `SearchInsightsPage` requests tab; realtime link `/admin/search-insights?tab=requests`.
- Analytics: `AnalyticsPage.jsx` + `analytics/` modules + `analyticsService.js`, period-filtered only.
- Realtime: `AdminRealtimeContext.jsx` + `stockNotificationService.js` + `browserNotification.js` with dashboard links + explicit permission.
- SEO/PWA: `useSeo.js` + `scripts/generate-sitemap.js` (runs in `npm run build`) + `public/` assets.
- Vite: React Compiler via `@rolldown/plugin-babel`; vendor chunk split (framer-motion, react-vendor); home-chunk modulepreload.
- Tests colocated (`*.test.jsx/js`); e2e in `e2e/` + `playwright.config.js`.

## Engineering decisions
- Keep React Compiler + react-hooks lint compatible components.
- Extend shared tokens/utils before one-off styles; preserve nested-CSS syntax.
- Design source `Design/milano_luxury_cosmetics/DESIGN.md`; `Design/*/` snapshots are read-only references.
- DB docs in `dataBase Tabels/` are schema context for cart/orders/products/settings/customers/wishlist/search/availability work.
