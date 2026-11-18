/**
 * Metric cards shown above the orders table.
 *
 * `completedOrders` intentionally mirrors `deliveredOrders` and
 * `pendingOrders` folds into `processingOrders`, matching the previous inline
 * implementation so the dashboard labels stay identical.
 */
export function buildOrdersMetricCards({
  totalOrders = 0,
  newOrders = 0,
  processingOrders = 0,
  pendingOrders = 0,
  shippedOrders = 0,
  deliveredOrders = 0,
  completedOrders = 0,
  cancelledOrders = 0,
}) {
  const effectiveDelivered = deliveredOrders || completedOrders
  const effectiveProcessing = processingOrders || pendingOrders

  return [
    {
      key: 'all',
      title: 'إجمالي الطلبات',
      count: totalOrders,
      icon: 'shopping_basket',
      bg: 'rgba(107, 92, 79, 0.15)',
      color: 'var(--color-secondary)',
    },
    {
      key: 'new',
      title: 'طلبات جديدة',
      count: newOrders,
      icon: 'fiber_new',
      bg: 'var(--pink-100, #fae4f1)',
      color: 'var(--pink-700, #b04b86)',
    },
    {
      key: 'processing',
      title: 'قيد التنفيذ',
      count: effectiveProcessing,
      icon: 'pending_actions',
      bg: 'var(--color-warning-container, #ffefc2)',
      color: 'var(--color-warning, #9a6b00)',
    },
    {
      key: 'shipped',
      title: 'تم الشحن',
      count: shippedOrders,
      icon: 'local_shipping',
      bg: 'var(--pink-300, #e7b7d5)',
      color: 'var(--pink-900, #471936)',
    },
    {
      key: 'delivered',
      title: 'تم التوصيل',
      count: effectiveDelivered,
      icon: 'check_circle',
      bg: 'var(--color-success-container, #dff0e2)',
      color: 'var(--color-success, #1e7e34)',
    },
    {
      key: 'cancelled',
      title: 'طلبات ملغاة',
      count: cancelledOrders,
      icon: 'cancel',
      bg: 'var(--color-danger-container, #ffdad6)',
      color: 'var(--color-danger, #ba1a1a)',
    },
  ]
}
