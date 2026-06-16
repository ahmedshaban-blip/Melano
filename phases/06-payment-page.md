# Phase 06 - Payment Page

## Source

- `Design/Payment - melano/code.html`
- `Design/Payment - melano/screen.png`

## Route

`/checkout/payment`

## Goal

Build the payment step with cash-on-delivery, wallet payment, proof upload, shipping review, order summary, and confirmation state.

## Layout Scope

- Checkout page shell.
- Payment method cards.
- Cash-on-delivery instructions.
- Wallet payment instructions with wallet number, account name, proof upload, and WhatsApp support action.
- Shipping address review.
- Sticky order summary.
- Place-order CTA.
- Order success confirmation state.

## Components Needed

- `CheckoutLayout`
- `PaymentMethodSelector`
- `WalletPaymentPanel`
- `ProofUpload`
- `ShippingAddressReview`
- `OrderSummary`
- `OrderSuccessDialog` or inline success screen.

## Data Needed

- Selected payment method.
- Shipping details from previous step.
- Cart items and totals.
- Wallet payment metadata.
- Uploaded proof file metadata.

## Interactions

- Payment method switches between COD and wallet content.
- Proof upload accepts image/PDF metadata and shows attached state.
- Place order validates wallet proof when wallet method is selected.
- Success state displays generated order number.

## Acceptance Criteria

- Payment switching does not lose current checkout data.
- Wallet proof upload has success and error states.
- Shipping address review is visible before order placement.
- Order confirmation state is clear and route-safe.
