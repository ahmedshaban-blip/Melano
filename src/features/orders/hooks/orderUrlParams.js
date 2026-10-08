const ORDER_TARGET_KEYS = ['orderId', 'orderNumber']

/**
 * Toggling the active status chip falls back to 'all' when the same status is
 * re-selected, and the URL is always kept in sync with the local filter.
 */
export function toggleStatusParam(nextStatus, statusFilter) {
  return nextStatus === statusFilter ? 'all' : (nextStatus || 'all')
}

export function withStatusParam(searchParams, targetStatus) {
  const nextParams = new URLSearchParams(searchParams)
  if (targetStatus === 'all') {
    nextParams.delete('status')
  } else {
    nextParams.set('status', targetStatus)
  }
  return nextParams
}

export function withoutOrderTargetParams(searchParams) {
  const nextParams = new URLSearchParams(searchParams)
  ORDER_TARGET_KEYS.forEach((key) => nextParams.delete(key))
  return nextParams
}

export function hasOrderTargetParam(searchParams) {
  return ORDER_TARGET_KEYS.some((key) => searchParams.has(key))
}

/**
 * Resolves a deep-linked order from `?orderId=` / `?orderNumber=` params.
 * Matches on rowId first, then falls back to order-number containment.
 */
export function findOrderByTargetParams(orders = [], searchParams) {
  const targetOrderId = searchParams.get('orderId')
  const targetOrderNum = searchParams.get('orderNumber')

  if (!targetOrderId && !targetOrderNum) return undefined

  return orders.find(
    (order) =>
      (targetOrderId && (order.rowId === targetOrderId || order.id === targetOrderId)) ||
      (targetOrderNum && (order.id === targetOrderNum || order.id.includes(targetOrderNum))),
  )
}