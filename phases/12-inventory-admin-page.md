# Phase 12 - Inventory Admin Page

## Source

- `Design/Inventory_admin/code.html`
- `Design/Inventory_admin/screen.png`

## Route

`/admin/inventory`

## Goal

Build the admin inventory management page for listing, adding, editing, and tracking product stock.

## Layout Scope

- Admin shell with sidebar/header.
- Inventory heading.
- Product table/list with image, name, category, price, stock, status, and actions.
- Add product panel/form.
- Search/filter controls.
- Stock/status badges.

## Components Needed

- `AdminLayout`
- `InventoryToolbar`
- `InventoryTable`
- `InventoryStatusBadge`
- `ProductForm`
- `TextField`
- `SelectField`

## Data Needed

- Admin product list.
- Category options.
- Product form state.
- Stock status derivation rules.

## Interactions

- Search filters products by name/category.
- Add product validates required fields and inserts into local list.
- Edit action loads product into form.
- Delete action should require a non-modal confirmation pattern if possible.
- Stock status updates from quantity.

## Acceptance Criteria

- Inventory page shares `AdminLayout` with dashboard.
- Product table remains readable on small screens through responsive rows or horizontal scroll.
- Add/edit form does not mutate data until submitted.
- Admin actions are clearly separated from customer storefront actions.
