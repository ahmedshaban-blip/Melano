/**
 * Reads the human-facing order number.
 *
 * `orderFromRow` publishes the human-facing order number on `id` and keeps the
 * row PK on `rowId`, so `id` is the order number for view models and is never
 * truncated. The raw `orders` row — still what `getOrCreateCustomerProfile()`
 * hands the account page — carries the same value on `order_number`, so it is
 * read first to keep that caller showing the order number instead of the row PK.
 */
export function resolveOrderNumber(order) {
  return order.order_number || order.id || 'غير محدد'
}

/**
 * Whether a 1-click re-order is possible.
 *
 * `orderFromRow` maps line items onto `items`; a raw row still reaches this
 * modal with `order_items`. Reading only the raw column left `canReorder`
 * permanently false, hiding the 1-click re-order button for view models.
 */
export function resolveCanReorder(order) {
  return Boolean(order.items?.length ?? order.order_items?.length)
}
