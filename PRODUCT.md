# Product

## Register

product

## Users

Melano serves two primary user groups. The first is customers browsing and buying luxury cosmetics through the storefront, often on mobile, looking for a refined shopping experience that feels premium, calm, and trustworthy. The second is store managers and internal operators using the admin interface to manage products, inventory, clients, and orders with speed and clarity.

## Product Purpose

Melano exists to present beauty products through a polished luxury retail experience while keeping shopping and store operations straightforward. On the storefront, success means customers can discover, compare, and purchase products with confidence. On the admin side, success means operators can manage the catalog and customer activity efficiently without visual noise or workflow friction.

## Product Availability Requests

When a signed-in customer searches for a product that has no matching catalog results, Melano offers an optional **“Notify me when available”** request. The customer provides a valid Egyptian phone number and explicitly consents to contact about that search.

- The request stores the search term, a normalized term for matching, the requesting account, the submitted phone number, and the consent timestamp.
- A customer can have one open request for the same normalized search and phone number. Open requests are `new` and `contacted`; a new request is possible after `available` or `closed`.
- Administrators manage requests from the **Customer Search** area: they can copy the phone number, open WhatsApp, call the number, add internal notes, associate an available product, and update the request lifecycle.
- Lifecycle: `new` → `contacted` → `available` or `closed`. A request can also be closed directly from `new`; closed requests record either customer cancellation or another reason.
- The initial release uses manual outreach only. WhatsApp availability is never assumed, so the admin UI always provides both WhatsApp and phone-call actions.
- Closed requests are retained for 90 days, then removed automatically. Available requests remain for demand reporting.

## Store Operations

Store managers use an admin workspace to maintain the catalog, inventory, orders, customers, and operational insight without leaving the Melano brand system.

- Inventory operations include product creation and editing, stock visibility, pricing and discount controls, and spreadsheet import/export support.
- Order and customer workspaces support day-to-day fulfillment and customer-service workflows, featuring reactive search order opening from the global Command Palette (`Ctrl + K`).
- Order financials are dynamically computed from catalog items and Supabase settings (`shipping_fee`, `cod_fee`), explicitly storing `payment_method` (`cash` vs `wallet`) for transparent accounting and customer service tracking.
- The admin analytics workspace provides a period-filtered view of historical revenue, order volume, average order value, sales trends, product/category/brand performance, top customers, order-status distribution, and wishlist additions. It is not an accounting or report-exporting tool.
- Low-stock and availability activity can surface through realtime admin notifications so operators can respond promptly.

## Customer Experience Foundations

The storefront is mobile-first and includes product discovery, collections, search, offers, product details, cart, wishlist, account access, checkout, interactive order tracking, and legal pages. Search analytics and the unavailable-product flow help the store understand demand that the catalog does not yet satisfy.

- **Order Tracker Modal**: Customers can track order status visually through a 4-stage stepper (`new` ➔ `processing` ➔ `shipped` ➔ `delivered`), view itemized financial breakdowns matching checkout (`المجموع الفرعي`, `الشحن`, `رسوم الدفع عند الاستلام`, `طريقة الدفع`, `الإجمالي`), re-order in 1-click, and contact WhatsApp customer service using dynamic admin settings.

The customer experience also supports search-engine and installability foundations through per-page SEO metadata, a generated sitemap, and progressive-web-app assets.

## Brand Personality

Melano should feel luxurious, soft, and professional. The tone is confident and elegant, never loud. The interface should communicate quality through restraint, careful typography, warm neutrals, and selective gold emphasis rather than flashy visuals or aggressive animation.

## Anti-references

This should not look like a cheap online store with harsh colors, crowded layouts, or distracting effects. It should also avoid noisy motion, exaggerated gold treatments, and generic dashboard styling that feels cold, templated, or disconnected from the storefront identity.

## Design Principles

1. Luxury through restraint: premium feel comes from spacing, typography, and material contrast, not excess decoration.
2. Clarity before flourish: every enhancement must preserve readability, hierarchy, and speed of use.
3. Shared brand, tuned surfaces: storefront can feel more expressive, while admin stays quieter and more utilitarian.
4. Motion with purpose: movement should support emphasis and polish, never distract from shopping or management tasks.
5. Trust through consistency: the same core visual language should connect customer-facing and admin surfaces.

## Accessibility & Inclusion

Text must remain highly legible with strong contrast and clear hierarchy. Motion should respect reduced-motion preferences and avoid effects that can distract or fatigue users. Decorative treatments must never reduce readability, especially for Arabic content, headings, and key UI labels.
