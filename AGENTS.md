# AGENTS.md

This file provides guidance to agents when working with code in this repository.

## Strict rules — production-critical

The code in this repository ships to production: **this is essential and very risky (أمر ضروري وخطير جداً).**

- **No file may exceed 80 lines.** This applies to every source file, including CSS partials and barrels. Measure with the editor line count — `(Get-Content -LiteralPath $f).Count`, not `Measure-Object -Line`, which undercounts. Exactly 80 is allowed.
- **Use component decomposition** to stay within that budget. Keep the original file at its existing path exporting the exact same names (turn it into a barrel/composition) and extract focused modules/hooks/components under sensible subfolders. Never rename or delete an existing file.
- **Never break or change logic.** Only move code: preserve conditions, values, ordering, timing, props, default props, `useCallback`/`useMemo`/effect dependency arrays, and every DOM detail (classNames, aria, styles, text). Keep the "why" comments — condense wording if needed, never delete the rationale.

### How to comply

- Verify before committing: `npm run test`, `npm run build`, `npm run lint`, plus a repo-wide scan showing no non-test `src`/CSS file over 80 lines.
- Follow the reference pattern in `src/features/cart/**`: page kept as composition + `components/<area>/*`, store context + focused hooks, service barrel re-exporting split modules.
- CSS is split into `@import` barrels over partials; cut only at rule boundaries, preserve cascade order, and check semantic equivalence (same selectors + declarations, same order) before and after.
- Test files are exempt from the 80-line rule and must not be split. If a stylesheet moves behind a barrel, update only that test's stylesheet loader (assertions stay unchanged).

### Learned rules (enforced — see `memory-bank/lessons.md`)

- **React Compiler is on**: any component wrapping a library that owns its own render scheduling (e.g. TanStack Virtual) must carry `'use no memo'`. Never remove that directive or the accompanying `react-hooks/incompatible-library` comment.
- **Service worker is production-only**: register `/sw.js` only under `import.meta.env.PROD`; bump `CACHE_NAME` when the caching strategy changes.
- **Motion**: never use a CSS maths function (`min`/`max`/`clamp`) as a Framer Motion tween endpoint, and never hand-roll `will-change` for an element Framer animates.
- **Images**: no `content-visibility: auto` on sections that contain images; the wsrv URL carries no `&default=`; uploaded product images are downscaled to WebP on upload (`productImageCompress.js`).
- **List layout**: the collection grid column count lives on `.virtual-product-row` CSS and MUST equal `MOBILE_COLUMNS`/`gridColumnSnapshot` in `useVirtualGridMetrics.js`, or virtualized rows render half-filled skeleton slots.
- **Verification**: confirm motion/perf changes on a physical device and record "NOT MEASURED" honestly. Scoped detail: `.agents/rules/*.md`.

- This is a React 19 + Vite 8 storefront/admin app with Supabase integration, Vitest, and Playwright; available scripts are `npm run dev`, `npm run build`, `npm run lint`, `npm run preview`, `npm run test`, and `npm run test:e2e`. `npm run build` also runs `scripts/generate-sitemap.js`.
- App entry is `src/main.jsx`, which mounts the router-driven app from `src/app/App.jsx`; route definitions live in `src/app/routes.jsx`, so new pages should be wired there instead of reintroducing the old Vite template structure.
- The current route map already covers storefront, checkout, auth, account, and admin flows; keep naming and URL patterns consistent with the existing routes such as `/collection`, `/checkout/shipping`, `/auth/callback`, and `/admin/inventory/:productId/edit`.
- Admin pages are protected through `src/app/routes/guards/AdminRoute.jsx`; preserve that boundary for any new admin-only screens instead of adding ad-hoc role checks inside pages.
- Supabase client configuration depends on `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from `.env`; do not hardcode project credentials in source files.
- The codebase is feature-sliced: data access and business rules belong in `src/features/<feature>/services/` or `src/shared/services/`. The legacy `src/services/` directory is empty — do not add code there. Keep page components focused on composition, view state, and user interaction.
- Shared UI building blocks live under `src/components/common/`, while layout shells are under `src/components/layout/`; reuse those before creating page-local duplicates.
- There is no `src/data/` directory; live data is read through feature services and `src/shared/services/`. Keep interfaces stable when changing a data source so pages and tests do not require broad rewrites.
- Tests already exist with Vitest and Testing Library in colocated `*.test.jsx` and `*.test.js` files; extend that pattern for new coverage instead of introducing a second test layout.
- Playwright end-to-end coverage is configured through `playwright.config.js`; add browser-flow coverage there when a change crosses routing, authentication, checkout, or a critical admin workflow.
- ESLint is flat config and primarily targets `**/*.{js,jsx}`; non-JS assets and design docs are not linted, so be extra careful with manual consistency in CSS, Markdown, and design-reference updates.
- Vite uses React Compiler via `@rolldown/plugin-babel` and `reactCompilerPreset()` in `vite.config.js`; keep components compatible with compiler assumptions and `react-hooks` lint rules.
- CSS currently relies on native nested selectors inside plain `.css` files, with shared styling organized in `src/styles/`; preserve nested-CSS syntax and prefer extending the shared token/base/utility files before scattering one-off styles.
- Primary product/design source is `Design/milano_luxury_cosmetics/DESIGN.md`; generated HTML/screenshots under `Design/*/` are reference artifacts only, so port designs into `src/` rather than editing snapshot files.
- Database reference notes live in `dataBase Tabels/`; use those Markdown files as schema/context documentation when working on Supabase-backed cart, orders, products, settings, customers, wishlist features, search analytics, and availability requests.
- Order financials calculation logic is centralized in `src/features/orders/services/orderFinancialsService.js` and dynamic store settings (`shipping_fee`, `cod_fee`) from Supabase `settings` table via `fetchOrderFinancialSettings()`. Storefront orders explicitly record `payment_method` (`cash` vs `wallet`) in Supabase. Keep the unified financial breakdown layout (`المجموع الفرعي`, `الشحن`, `رسوم الدفع عند الاستلام`, `خصم العروض`, `الإجمالي`, `طريقة الدفع`) consistent across customer order tracking (`src/features/orders/components/OrderTrackerModal.jsx`), admin order drawer (`src/features/orders/components/OrderDrawerModal.jsx`), and admin activity details (`src/features/orders/components/AdminOrderDetailsModal.jsx`).
- Storefront order tracking is provided in `src/features/orders/components/OrderTrackerModal.jsx`, supporting a 4-stage visual stepper (`new` ➔ `processing` ➔ `shipped` ➔ `delivered`), 1-click re-ordering, WhatsApp customer service contact, and itemized financial summary matching checkout.
- Product-availability requests are managed through `src/features/availability/services/productAvailabilityService.js` and the `product_availability_requests` Supabase table. Preserve the authenticated submission RPC, admin-only management boundary, consent timestamp, normalized Egyptian number format (`20xxxxxxxxxx`), duplicate-open-request rule, two-per-phone 24-hour rate limit, and scheduled 90-day deletion of closed requests.
- The unavailable-product storefront flow belongs in `src/features/search/pages/SearchResultsPage.jsx`: show it only when the catalog itself has no match, never merely because filters hide otherwise matching products. Unauthenticated visitors must return to the same search and have the request form reopened after authentication.
- Availability request operations belong in the `طلبات الإبلاغ عند التوفر` tab of `src/features/admin/search-insights/pages/SearchInsightsPage.jsx`; preserve manual WhatsApp and phone-call links because a phone number may not have WhatsApp. Keep the realtime new-request dashboard link pointing to `/admin/search-insights?tab=requests`.
- Admin analytics are implemented at `src/features/admin/analytics/pages/AnalyticsPage.jsx` with supporting modules under `src/features/admin/analytics/` and `src/features/admin/analytics/services/analyticsService.js`. Keep this surface focused on period-filtered operational insight, not accounting or report export.
- Realtime admin notification behavior is coordinated by `src/features/admin/notifications/store/AdminRealtimeContext.jsx`, `src/features/admin/notifications/services/stockNotificationService.js`, and `src/features/admin/notifications/utils/browserNotification.js`; preserve dashboard links and explicit browser-notification permission handling.
- SEO and PWA support are implemented through `src/shared/hooks/useSeo.js`, `scripts/generate-sitemap.js`, and assets under `public/`; preserve the sitemap generation step in the production build.
- Brand system is "Modern Italian Opulence": Playfair Display headings, Inter body text, metallic gold `#735c00`/`#d4af37`, soft beige surfaces, 8px spacing baseline, 1280px desktop container, and 20px mobile margins.
- Keep UI vocabulary aligned with the provided flows: home, collection, product details, cart, wishlist, login/sign-up, account, shipping/payment, analytics, clients, orders, and inventory/admin dashboard.

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues; external pull requests are not a triage surface. See `docs/agents/issue-tracker.md`.

### Triage labels

The repository uses the canonical five-label triage vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

The repository uses a single root context document and root ADR directory. See `docs/agents/domain.md`.
