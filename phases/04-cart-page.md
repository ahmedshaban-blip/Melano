# Phase 04 - Shopping Cart Page

## Source

- `Design/shipping_cart_melano/code.html`
- `Design/shipping_cart_melano/screen.png`

## Route

`/cart`

## Goal

Build the cart page where users review products, adjust quantities, remove items, and continue to shipping details.

## Layout Scope

- Storefront navigation.
- Cart page heading.
- Cart item list with image, name, selected option, price, quantity, and remove action.
- Order summary with subtotal, shipping estimate, and total.
- Continue checkout CTA to `/checkout/shipping`.
- Empty cart state.
- Shared footer.

## Components Needed

- `StorefrontLayout`
- `CartItemRow`
- `QuantityStepper`
- `OrderSummary`
- `EmptyState`

## Data Needed

- Cart items with product ID, quantity, variant, unit price.
- Product lookup data.
- Shipping estimate config.

## Interactions

- Quantity increment/decrement updates totals.
- Remove action deletes item.
- Continue checkout disabled when cart is empty.
- Empty cart CTA returns to `/collection`.

## Acceptance Criteria

- Totals update correctly from cart state.
- Layout remains readable with one item or many items.
- Empty cart state is implemented.
- Checkout CTA routes to shipping only when cart has items.
