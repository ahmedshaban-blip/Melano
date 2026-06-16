# Phase 07 - Wishlist Page

## Source

- `Design/Your Wishlist - Melano/code.html`
- `Design/Your Wishlist - Melano/screen.png`

## Route

`/wishlist`

## Goal

Build the saved products page with product cards, remove actions, add-to-cart actions, and an empty wishlist state.

## Layout Scope

- Storefront navigation.
- Wishlist heading and product count.
- Wishlist product grid.
- Empty state for no saved products.
- Shared footer.

## Components Needed

- `StorefrontLayout`
- `WishlistGrid`
- `ProductCard`
- `EmptyState`

## Data Needed

- Wishlist product IDs.
- Product catalog lookup.

## Interactions

- Remove from wishlist updates list immediately.
- Add to cart keeps product in wishlist unless explicitly removed.
- Product click routes to details page.
- Empty state CTA routes to collection.

## Acceptance Criteria

- Empty and populated states both exist.
- Product cards remain aligned with collection/home styles.
- Wishlist count updates from state.
- Mobile grid remains easy to scan.
