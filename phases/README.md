# MILANO Implementation Phases

This folder converts the supplied `Design/` references into implementation phases for the React app.

## Phase Order

| Phase | File | Design Source |
| --- | --- | --- |
| 00 | `00-project-structure.md` | Shared app structure and design foundation |
| 01 | `01-home-page.md` | `Design/Melano - Luxury Cosmetics Home/` |
| 02 | `02-collection-page.md` | `Design/Our Collection - Melano/` |
| 03 | `03-product-details-page.md` | `Design/Product Details - melano/` |
| 04 | `04-cart-page.md` | `Design/shipping_cart_melano/` |
| 05 | `05-shipping-details-page.md` | `Design/Shipping Details - melano/` |
| 06 | `06-payment-page.md` | `Design/Payment - melano/` |
| 07 | `07-wishlist-page.md` | `Design/Your Wishlist - Melano/` |
| 08 | `08-login-page.md` | `Design/Login - Melano/` |
| 09 | `09-sign-up-page.md` | `Design/Sign Up - MILANO/` |
| 10 | `10-account-page.md` | `Design/mu_account-melano/` |
| 11 | `11-admin-dashboard-page.md` | `Design/admin_dashboard_melano/` |
| 12 | `12-inventory-admin-page.md` | `Design/Inventory_admin/` |

## Implementation Strategy

Start with Phase 00, then implement shared layouts/components before page-specific work. Storefront pages should share one layout and product-card system. Checkout pages should share order-summary logic. Admin pages should use a separate admin layout and data model.

## Verification Per Implementation Phase

- Run `npm run lint`.
- Run `npm run build`.
- Do not claim automated tests until a test runner is added.
