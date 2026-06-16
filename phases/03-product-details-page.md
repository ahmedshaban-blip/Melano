# Phase 03 - Product Details Page

## Source

- `Design/Product Details - melano/code.html`
- `Design/Product Details - melano/screen.png`

## Route

`/product/:productId`

## Goal

Build a premium product detail page with gallery, product options, cart/wishlist actions, reviews, and related products.

## Layout Scope

- Storefront navigation.
- Product gallery with main image and thumbnails.
- Product title, brand/category, price, description, and availability.
- Variant or option selector where applicable.
- Quantity selector.
- Add to cart and wishlist actions.
- Product details/benefits content.
- Customer reviews section.
- Related products section.
- Shared footer.

## Components Needed

- `StorefrontLayout`
- `ProductGallery`
- `ProductInfoPanel`
- `VariantSelector`
- `QuantityStepper`
- `ReviewList`
- `RelatedProducts`
- `ProductCard`

## Data Needed

- Product details by ID.
- Product images.
- Variants/options.
- Reviews.
- Related product IDs.

## Interactions

- Thumbnail click updates main image.
- Quantity changes update add-to-cart payload.
- Add to cart creates or increments a cart item.
- Wishlist toggle persists in app state.
- Related product click navigates to another product details route.

## Acceptance Criteria

- Product details page uses real route params or an equivalent routing abstraction.
- Missing product ID renders a refined not-found state.
- Gallery remains stable across desktop and mobile.
- Add-to-cart and wishlist actions expose clear success/active states.
