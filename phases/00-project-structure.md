# Phase 00 - Project Structure and Shared Foundation

## Goal

Prepare the React app for the full MILANO storefront, checkout, customer account, and admin flows before implementing individual pages.

## Design References

- `Design/milano_luxury_cosmetics/DESIGN.md`
- `Design/*/code.html`
- `Design/*/screen.png`

## Routes

Use clear, stable routes that map directly to the designed screens:

| Route | Page |
| --- | --- |
| `/` | Home |
| `/collection` | Collection listing |
| `/product/:productId` | Product details |
| `/wishlist` | Wishlist |
| `/cart` | Shopping cart |
| `/checkout/shipping` | Shipping details |
| `/checkout/payment` | Payment |
| `/login` | Login |
| `/signup` | Sign up |
| `/account` | Customer account |
| `/admin` | Admin dashboard |
| `/admin/inventory` | Inventory management |

## Recommended Structure

```text
src/
  app/
    App.jsx
    routes.jsx
  assets/
    images/
  components/
    admin/
    auth/
    checkout/
    common/
    layout/
    product/
  data/
    adminMetrics.js
    orders.js
    products.js
    user.js
  pages/
    account/
      AccountPage.jsx
    admin/
      AdminDashboardPage.jsx
      InventoryPage.jsx
    auth/
      LoginPage.jsx
      SignUpPage.jsx
    checkout/
      CartPage.jsx
      PaymentPage.jsx
      ShippingPage.jsx
    storefront/
      CollectionPage.jsx
      HomePage.jsx
      ProductDetailsPage.jsx
      WishlistPage.jsx
  styles/
    base.css
    tokens.css
    utilities.css
```

## Shared Components

- `StorefrontLayout`: RTL shell with top navigation, search, wishlist/cart/account icons, and footer.
- `CheckoutLayout`: checkout shell with progress state and order summary.
- `AuthLayout`: split editorial/auth layout used by login and sign-up.
- `AdminLayout`: admin sidebar/header shell for dashboard and inventory.
- `ProductCard`: 4:5 image ratio, product brand, title, price, wishlist action, quick-buy overlay.
- `OrderSummary`: reusable summary for cart, shipping, and payment.
- `PrimaryButton`, `SecondaryButton`, `GhostButton`.
- `TextField`, `SelectField`, `RadioCard`, `QuantityStepper`.
- `SectionHeader`, `EmptyState`, `Breadcrumbs`.

## Styling Rules

- Keep RTL support first-class: `dir="rtl"`, logical CSS properties, Arabic labels.
- Preserve the brand system: Playfair Display headings, Inter body, metallic gold `#735c00` / `#d4af37`, beige surfaces, soft borders.
- Keep plain CSS nested selector syntax unless the build is changed and verified.
- Use CSS tokens for spacing, color, typography, radius, shadows, and z-index.
- Use a 1280px desktop container, 64px desktop margins, 20px mobile margins, and 8px spacing baseline.

## Data Strategy

- Start with local mock data in `src/data/` so all screens can be implemented without backend blocking.
- Use stable IDs for products, categories, cart items, wishlist items, orders, admin products, and dashboard metrics.
- Keep currency formatting centralized.

## Implementation Notes

- Add routing deliberately. If using URL routes, install and configure `react-router-dom`; otherwise keep route state temporary and document the limitation.
- React 19 + React Compiler is enabled. Avoid unnecessary `useMemo` and `useCallback`; keep components pure and compiler-compatible.
- No test runner exists yet. Do not claim tests beyond `npm run lint` or `npm run build` until a test tool is added.

## Acceptance Criteria

- Project folders exist with clear ownership by domain.
- Shared design tokens are created before page-specific CSS.
- All page phases can reference reusable components instead of duplicating layouts.
- `npm run lint` and `npm run build` remain the minimum verification commands for implementation phases.
