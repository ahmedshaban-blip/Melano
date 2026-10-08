/**
 * Pure aggregation helpers for the orders list metrics shown in OrdersMetrics.
 *
 * `completed` intentionally mirrors `delivered` so the dashboard label stays
 * identical to the previous inline implementation.
 */
export function countOrdersByStatus(orders = []) {
  const counts = {
    new: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
  }

  for (const order of orders) {
    if (order && Object.hasOwn(counts, order.status)) {
      counts[order.status] += 1
    }
  }

  return {
    ...counts,
    completed: counts.delivered,
    pending: counts.new + counts.processing,
  }
}