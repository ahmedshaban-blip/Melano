# Project Brief — Melano

## Core goals
- Luxury cosmetics e-commerce (React 19 + Vite 8 + Supabase) serving storefront customers and admin operators.
- Storefront: discover, compare, purchase with premium calm trustworthy UX (mobile-first).
- Admin: manage catalog, inventory, orders, customers, search insights, analytics with speed and clarity.

## Scope
- Storefront: home, collection, product details, search, offers, cart, wishlist, auth, account, checkout (shipping/payment), order tracking, legal pages, PWA/SEO.
- Admin: dashboard, inventory (CRUD + import/export), orders + global search (Ctrl+K), clients, analytics, search-insights + availability requests, realtime notifications.
- Backend: Supabase Postgres + Auth + Realtime. Env: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.

## Requirements / constraints
- Routes wired in `src/app/routes.jsx`; entry `src/main.jsx` → `src/app/App.jsx`.
- Admin guard: `src/app/routes/guards/AdminRoute.jsx` (no ad-hoc role checks).
- Feature-sliced code: `src/features/*/{pages,components,hooks,services}`, shared UI in `src/components/common/`, layouts in `src/app/layouts/`, shared services in `src/shared/services/`.
- Legacy `src/services/` is empty — do not add code there; use feature services or `src/shared/services/`.
- Tests: Vitest colocated `*.test.jsx/js`; e2e Playwright for routing/auth/checkout/admin flows.
- Brand: Modern Italian Opulence — Playfair Display + Inter, gold `#735c00`/`#d4af37`, beige surfaces, 8px grid, 1280px container, 20px mobile margins.
- Order financials centralized; unified Arabic breakdown labels must stay consistent across tracker/drawer/admin modals.
- Availability requests: auth + consent + EG normalized phone `20xxxxxxxxxx`, 1 open per (normalized search + phone), 2/phone/24h limit, lifecycle `new→contacted→available|closed`, 90-day deletion of closed.
