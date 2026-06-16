# Phase 10 - Customer Account Page

## Source

- `Design/mu_account-melano/code.html`
- `Design/mu_account-melano/screen.png`

## Route

`/account`

## Goal

Build the customer account dashboard with profile details, recent orders, and account navigation.

## Layout Scope

- Storefront navigation.
- Customer identity/privilege header.
- Account navigation panel.
- Personal information section.
- Recent orders list.
- Address or saved details summary if present.
- Logout action.
- Shared footer.

## Components Needed

- `StorefrontLayout`
- `AccountHeader`
- `AccountNav`
- `ProfileDetails`
- `RecentOrders`
- `OrderStatusBadge`

## Data Needed

- Mock user profile.
- Recent orders.
- Membership/tier metadata.

## Interactions

- Account nav switches sections or links to future account subroutes.
- Logout clears mock auth state and routes to login.
- Order row can link to order detail later.

## Acceptance Criteria

- Page handles logged-out access with redirect or sign-in prompt.
- Recent orders show status, date, total, and item summary.
- Account layout is usable on mobile without cramped sidebars.
- Brand language remains premium, not generic dashboard UI.
