# Phase 02 - Collection Page

## Source

- `Design/Our Collection - Melano/code.html`
- `Design/Our Collection - Melano/screen.png`

## Route

`/collection`

## Goal

Build the product listing page with filtering and sorting for the full cosmetics catalog.

## Layout Scope

- Storefront navigation.
- Collection header with MILANO branding and page context.
- Filter panel for category, brand, and price range.
- Product grid with reusable `ProductCard`.
- Sort control and product count.
- Responsive mobile filter behavior.
- Shared footer.

## Components Needed

- `StorefrontLayout`
- `CollectionFilters`
- `PriceRangeFilter`
- `SortSelect`
- `ProductGrid`
- `ProductCard`
- `EmptyState`

## Data Needed

- Product catalog with category, brand, price, image, tags, and stock state.
- Filter option lists.

## Interactions

- Category/brand filters update the product grid.
- Price range filters visible products.
- Sorting supports recommended, price low-high, price high-low, newest.
- Wishlist action updates local wishlist state.
- Product card click routes to `/product/:productId`.

## Acceptance Criteria

- Filters remain usable on desktop and mobile.
- Empty filter results show a polished empty state, not a blank grid.
- Grid spacing follows the 8px baseline and 1280px max container.
- Product cards remain visually consistent with home and wishlist pages.
