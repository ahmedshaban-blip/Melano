export function statusBadgeClass(status) {
  if (status === 'delivered') return 'badge-available'
  if (status === 'shipped') return 'badge-low-stock'
  return 'badge-out-of-stock'
}

/**
 * Legacy orders pack `name|phone|address` into `order.address`. Returns the
 * trimmed parts and whether the legacy three-part shape is present.
 */
export function splitAddressParts(address) {
  const parts = address.split('|').map(p => p.trim())
  return { parts, hasParts: parts.length >= 3 }
}
