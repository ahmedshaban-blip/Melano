# Phase 05 - Shipping Details Page

## Source

- `Design/Shipping Details - melano/code.html`
- `Design/Shipping Details - melano/screen.png`

## Route

`/checkout/shipping`

## Goal

Build the shipping information step for checkout with validated customer address fields and persistent order summary.

## Layout Scope

- Checkout page shell.
- Shipping form with full name, phone, email, governorate/city, address, notes.
- Order summary sidebar.
- Back-to-cart action.
- Continue-to-payment CTA.

## Components Needed

- `CheckoutLayout`
- `ShippingForm`
- `TextField`
- `SelectField`
- `OrderSummary`

## Data Needed

- Cart items.
- Shipping form state.
- Available shipping regions or simple governorate list.

## Interactions

- Required fields validate before proceeding.
- Phone/email show clear validation messages.
- Shipping data is stored for payment step.
- Continue routes to `/checkout/payment`.

## Acceptance Criteria

- Form is accessible with labels, focus states, and error messages.
- Order summary matches cart totals.
- User cannot proceed with missing required shipping fields.
- Mobile layout stacks form before summary or uses a clear checkout order.
