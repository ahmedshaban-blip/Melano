# Phase 11 - Admin Dashboard Page

## Source

- `Design/admin_dashboard_melano/code.html`
- `Design/admin_dashboard_melano/screen.png`

## Route

`/admin`

## Goal

Build the admin overview dashboard for sales, orders, customers, and top products.

## Layout Scope

- Admin shell with sidebar/header.
- Overview title.
- Metric cards for revenue, orders, customers, and key inventory/product signals.
- Sales or trend visualization placeholder.
- Top product block.
- Recent activity or recent orders summary if present in reference.
- Link to inventory management.

## Components Needed

- `AdminLayout`
- `MetricCard`
- `AdminChartPanel`
- `TopProductCard`
- `RecentOrdersTable`
- `AdminNav`

## Data Needed

- Admin metrics.
- Sales trend data.
- Top product data.
- Recent orders.

## Interactions

- Admin nav routes to dashboard and inventory.
- Date range filter can be static initially but should have component ownership.
- Metric cards remain data-driven.

## Acceptance Criteria

- Admin UI is visually related to MILANO but optimized for operational clarity.
- Dashboard data comes from `src/data/adminMetrics.js` or equivalent mock source.
- Layout remains usable on tablet/mobile with collapsible navigation or stacked sections.
- No storefront footer is used in admin pages.
