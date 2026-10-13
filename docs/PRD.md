# Melano — Product Requirements Document

> **Version:** 1.0  
> **Last updated:** 2026-08-03  
> **Status:** Living document  

---

## 1. Product Overview

**Melano** is a luxury cosmetics e-commerce storefront and admin platform targeting the Egyptian market. The application delivers a premium online shopping experience for high-end beauty products, paired with a full-featured back-office for inventory, order, customer, and analytics management.

### 1.1 Vision

Create the digital equivalent of a high-end beauty atelier — a storefront that feels breathable, exclusive, and effortlessly sophisticated — while giving store operators real-time control over every operational aspect.

### 1.2 Target Audience

| Segment | Description |
|---------|-------------|
| **Shoppers** | Egyptian consumers seeking premium cosmetics; mobile-first, Arabic-speaking |
| **Store Admins** | Business operators managing products, orders, clients, and analytics |

### 1.3 Brand Identity

- **Concept:** "Modern Italian Opulence"
- **Typography:** Playfair Display (headings) + Inter (body)
- **Palette:** Luxurious pink `#E7B7D5` / rose `#d279af`, plum-gray secondary, soft beige surfaces, deep berry-plum text `#2b1724`
- **Layout:** 1280px desktop container, 8px spacing baseline, 20px mobile margins
- **Shape:** Soft-modern 4px–8px radii, ambient shadows, tonal layering

---

## 2. Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend Framework | React 19 + Vite 8 |
| Compiler | React Compiler via `@rolldown/plugin-babel` |
| Routing | React Router v7 (lazy routes) |
| Backend / DB | Supabase (PostgreSQL + Auth + Realtime + RLS) |
| Styling | Vanilla CSS with native nesting, shared token system |
| Testing | Vitest + Testing Library (unit), Playwright (E2E) |
| SEO | Custom `useSeo` hook + auto-generated sitemap |
| Export | SheetJS (xlsx) for admin data export |

---

## 3. User Roles & Authentication

### 3.1 Authentication Methods

- Email + password sign-up/sign-in
- Google OAuth (redirect-based)
- Auth callback at `/auth/callback`

### 3.2 Roles

| Role | Determination | Access |
|------|--------------|--------|
| **Visitor** (anonymous) | No session | Storefront browsing, search |
| **Customer** (authenticated) | Supabase session | Cart, wishlist, checkout, order tracking, account |
| **Admin** | `app_metadata.role === 'admin'` | All admin pages protected via `AdminRoute` gate |

---

## 4. Storefront Features

### 4.1 Home Page (`/`)

- Hero banner with brand messaging
- Featured product collections
- Category showcase
- Brand highlights
- Promotional sections

### 4.2 Product Discovery

| Route | Feature |
|-------|---------|
| `/collection` | Full product catalog with filters (category, brand, price range, tags) |
| `/categories` | Category browsing page |
| `/brands` | Brand directory and brand-filtered collections |
| `/offers` | Active promotions and discounted products |
| `/search` | Full-text search with results, zero-result handling, and product-availability request flow |
| `/product/:productId` | Product detail with images, description, pricing, add-to-cart, add-to-wishlist |

### 4.3 Search Analytics (Client-Side)

Search events are tracked silently per the `search_events` table schema:
- `search_submitted` — every search query
- `zero_results` — queries producing no matches
- `result_clicked` — product tap from results
- `added_to_cart` — cart add from search context

### 4.4 Product Availability Requests

When the catalog has no match for a search:
- Authenticated users can submit a "notify me when available" request
- Captures: search query, normalized Egyptian phone (`20xxxxxxxxxx`), explicit consent timestamp
- Duplicate-open-request prevention + 2-per-phone 24-hour rate limit
- Unauthenticated visitors return to the same search with the form reopened after login

### 4.5 Wishlist (`/wishlist`)

- Authenticated users can save/remove products
- Persistent wishlist backed by `wishlist_items` table
- Quick add-to-cart from wishlist

### 4.6 Cart (`/cart`)

- Server-synced cart via `cart` table (`user_id`, `product_id`, `quantity`, `selected`)
- Item selection toggle for selective checkout
- Quantity adjustment
- Real-time price calculation
- Proceed to checkout flow

### 4.7 Checkout Flow

Checkout is available to authenticated customers only (see roles in §3); anonymous visitors are redirected to login with their intended checkout URL preserved.

| Step | Route | Description |
|------|-------|-------------|
| **Shipping** | `/checkout/shipping` | Address form, shipping details |
| **Payment** | `/checkout/payment` | Payment method selection, order review, order placement |

**Order Financial Breakdown** (consistent across all order views):
- المجموع الفرعي (Subtotal)
- الشحن (Shipping fee — from `settings.shipping_fee`)
- رسوم الدفع عند الاستلام (COD fee — from `settings.cod_fee`, when applicable)
- خصم العروض (Discount)
- الإجمالي (Grand total)
- طريقة الدفع (Payment method: `cash` or `wallet`)

### 4.8 Account (`/account`)

- Profile information
- Order history with order tracking
- **Order Tracker Modal:** 4-stage visual stepper (`new` → `processing` → `shipped` → `delivered`)
- 1-click re-ordering
- WhatsApp customer service contact
- Itemized financial summary matching checkout

---

## 5. Admin Features

All admin routes are protected by `AdminRoute` — role-based gate checking `app_metadata.role === 'admin'`.

### 5.1 Dashboard (`/admin`)

- KPI cards (revenue, orders, customers, inventory)
- Real-time notifications for new orders and low stock
- Quick-action links to key admin sections
- Period-filtered operational insights

### 5.2 Inventory Management (`/admin/inventory`)

| Feature | Description |
|---------|-------------|
| Product list | Searchable, filterable grid of all products |
| Add product | `/admin/inventory/add` — full product creation form |
| Edit product | `/admin/inventory/:productId/edit` — same form in edit mode |
| Product fields | Title, category, brand, description, price, original_price, quantity, collection, status, tags, image_urls, image_source_type |
| Status management | Active / inactive / draft product states |

### 5.3 Order Management (`/admin/orders`)

- Order list with status filters
- **Order Drawer Modal:** detailed order view with financial breakdown
- Status progression: `new` → `processing` → `shipped` → `delivered`
- **Admin Order Details Modal:** full activity details and financial summary
- Order number, customer info, shipping address, placed_at timestamp

### 5.4 Client Management (`/admin/clients`)

- Customer directory with search
- Customer details: name, email, phone, avatar_initials, loyalty_tier, address
- Order history per customer
- Data export (xlsx)

### 5.5 Analytics (`/admin/analytics`)

- Period-filtered operational analytics
- Revenue trends, order volume, customer acquisition
- Supporting modules under `src/pages/admin/analytics/`
- Data service: `analyticsService.js`
- Focused on operational insight (not accounting/export)

### 5.6 Search Insights (`/admin/search-insights`)

| Tab | Purpose |
|-----|---------|
| Search analytics | Query trends, zero-result rates, conversion tracking |
| طلبات الإبلاغ عند التوفر | Product availability request management |

Availability request management:
- View/filter/update request statuses (`new` → `contacted` → `available`/`closed`)
- Close with reason: `customer_cancelled` or `other`
- Manual WhatsApp and phone-call links (phone number may not have WhatsApp)
- Realtime new-request dashboard link → `/admin/search-insights?tab=requests`
- `pg_cron` deletes closed requests after 90 days

### 5.7 Realtime Notifications

Coordinated by:
- `AdminRealtimeContext` — Supabase Realtime subscriptions
- `stockNotificationService` — low-stock alerts
- `browserNotification` utility — explicit browser-notification permission handling
- Dashboard links for immediate action

---

## 6. Database Schema

### 6.1 Core Tables

```mermaid
erDiagram
    customers ||--o{ orders : places
    customers ||--o{ cart : has
    customers ||--o{ wishlist_items : saves
    orders ||--|{ order_items : contains
    products ||--o{ order_items : "referenced in"
    products ||--o{ cart : "added to"
    products ||--o{ wishlist_items : "saved as"
    products ||--o{ search_events : "clicked from"

    customers {
        uuid id PK
        text full_name
        text email UK
        text phone
        text avatar_initials
        text loyalty_tier
        text address
        timestamptz created_at
        timestamptz updated_at
    }

    products {
        uuid id PK
        text title
        text category
        text brand
        text description
        numeric price
        numeric original_price
        int4 quantity
        text collection
        text status
        text[] tags
        text[] image_urls
        text image_source_type
        uuid created_by FK
        timestamptz created_at
        timestamptz updated_at
    }

    orders {
        uuid id PK
        text order_number UK
        uuid customer_id FK
        text status
        numeric total_amount
        text currency
        text shipping_address
        timestamptz placed_at
        timestamptz created_at
        timestamptz updated_at
    }

    order_items {
        uuid id PK
        uuid order_id FK
        uuid product_id FK
        text product_name
        int4 quantity
        numeric unit_price
        text image_url
        timestamptz created_at
    }

    cart {
        uuid id PK
        uuid user_id FK
        uuid product_id FK
        int4 quantity
        bool selected
        timestamptz created_at
    }

    wishlist_items {
        uuid id PK
        uuid user_id FK
        uuid product_id FK
        timestamptz created_at
        timestamptz updated_at
    }

    settings {
        text key PK
        text value
        timestamptz created_at
        timestamptz updated_at
    }
```

### 6.2 Analytics & Availability Tables

| Table | Purpose |
|-------|---------|
| `search_events` | Tracks search queries, zero-results, result clicks, cart additions |
| `product_availability_requests` | Stores "notify when available" requests with phone, consent, status lifecycle |
| `settings` | Key-value store for dynamic config (`shipping_fee`, `cod_fee`, etc.) |

### 6.3 Security

- All tables use **Row-Level Security (RLS)**
- Search event inserts: allowed for `anon` and `authenticated` (scoped to own `user_id`)
- Search event reads: admin-only via `app_metadata.role` check
- Availability requests: authenticated insert via RPC, admin-only read/update

---

## 7. Application Architecture

### 7.1 Project Structure

```
src/
├── app/               # App shell, RootLayout, routes
├── components/
│   ├── account/       # Order tracker, account widgets
│   ├── admin/         # AdminRoute gate, admin-specific components
│   ├── auth/          # Auth protection, login/signup components
│   ├── checkout/      # Checkout flow components
│   ├── common/        # Shared UI building blocks
│   ├── layout/        # Layout shells (storefront, admin)
│   └── product/       # Product card, detail components
├── context/           # CartContext, AuthBarrierContext, AdminRealtimeContext
├── data/              # Seed/mock data
├── hooks/             # Custom hooks (useSeo, etc.)
├── lib/               # Supabase client configuration
├── pages/
│   ├── account/       # Account page
│   ├── admin/         # All admin pages + sub-modules
│   ├── auth/          # Login, SignUp, AuthCallback
│   ├── checkout/      # Cart, Shipping, Payment
│   └── storefront/    # Home, Collection, Search, Product, Wishlist, etc.
├── services/          # Data access & business logic layer
├── styles/            # Shared CSS tokens, base styles, utilities
└── utils/             # Browser notification, WhatsApp templates, etc.
```

### 7.2 Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| Lazy-loaded routes | Code-splitting per page for fast initial load |
| Service layer separation | Pages focus on composition/view; data access in `services/` |
| React Compiler | Automatic memoization, compiler-compatible components required |
| Context-based state | `CartContext` for cart, `AuthBarrierContext` for auth gates, `AdminRealtimeContext` for admin subscriptions |
| Centralized order financials | Single `orderFinancialsService.js` ensures consistent breakdown across all order views |
| Dynamic settings from DB | `shipping_fee`, `cod_fee` fetched from Supabase `settings` table, not hardcoded |

### 7.3 SEO & PWA

- `useSeo` hook for per-page title/meta management
- Auto-generated `sitemap.xml` via `scripts/generate-sitemap.js` (runs on build)
- Dynamic routes for active products included in sitemap
- PWA assets in `public/`

---

## 8. Route Map

### Storefront

| Route | Page | Auth Required |
|-------|------|:---:|
| `/` | Home | ✗ |
| `/collection` | Product Collection | ✗ |
| `/search` | Search Results | ✗ |
| `/offers` | Offers & Promotions | ✗ |
| `/categories` | Categories | ✗ |
| `/brands` | Brands | ✗ |
| `/product/:productId` | Product Details | ✗ |
| `/wishlist` | Wishlist | ✓ |
| `/cart` | Shopping Cart | ✓ |
| `/checkout/shipping` | Shipping Details | ✓ |
| `/checkout/payment` | Payment & Order | ✓ |
| `/account` | My Account | ✓ |
| `/privacy-policy` | Privacy Policy | ✗ |
| `/terms` | Terms & Conditions | ✗ |

### Auth

| Route | Page |
|-------|------|
| `/login` | Login |
| `/signup` | Sign Up |
| `/auth/callback` | OAuth Callback |

### Admin (all require admin role)

| Route | Page |
|-------|------|
| `/admin` | Dashboard |
| `/admin/inventory` | Inventory List |
| `/admin/inventory/add` | Add Product |
| `/admin/inventory/:productId/edit` | Edit Product |
| `/admin/orders` | Orders Management |
| `/admin/clients` | Client Management |
| `/admin/analytics` | Analytics |
| `/admin/search-insights` | Search Insights & Availability Requests |

---

## 9. Non-Functional Requirements

### 9.1 Performance

- Code-split per route (lazy loading)
- React Compiler for automatic optimization
- Production build < 20s, gzipped bundle ~400KB total
- Sitemap generation integrated into build pipeline

### 9.2 Localization

- Primary language: Arabic (RTL)
- Egyptian phone number format: `20xxxxxxxxxx`
- Currency: Egyptian Pound (EGP)
- Arabic UI labels throughout storefront and admin

### 9.3 Security

- Supabase RLS on all tables
- Admin-only access enforced both client-side (`AdminRoute`) and server-side (RLS policies)
- No hardcoded credentials — env vars (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`)
- Consent-based data collection for availability requests

### 9.4 Testing

| Type | Tool | Pattern |
|------|------|---------|
| Unit/Integration | Vitest + Testing Library | Colocated `*.test.jsx` / `*.test.js` |
| End-to-End | Playwright | `playwright.config.js`, critical flows |

### 9.5 Browser Support

- Modern evergreen browsers
- Mobile-first responsive design
- CSS native nesting (requires modern browser support)

---

## 10. Glossary

| Term | Definition |
|------|-----------|
| **COD** | Cash on Delivery — payment method with additional fee |
| **Wallet** | Electronic wallet / InstaPay payment method |
| **RLS** | Row-Level Security — Supabase/PostgreSQL access control per row |
| **Search Event** | Tracked user interaction with search (submitted, zero results, click, cart add) |
| **Availability Request** | Customer request to be notified when an out-of-stock product becomes available |
| **AdminRoute** | Client-side route guard that checks `app_metadata.role === 'admin'` |
| **Order Financials** | Centralized calculation of subtotal, shipping, COD fee, discount, and grand total |
