/**
 * Legacy orders store phone + address as a single `phone|city|address` string.
 * Unpack it for the export sheet, falling back to the raw fields.
 */
export function resolveExportContact(order) {
  let phone = order.phone || '-'
  let address = order.address || '-'

  if (order.address && order.address.includes('|')) {
    const parts = order.address.split('|').map((part) => part.trim())
    if (parts.length >= 3) {
      phone = parts[1]
      address = parts[2]
    }
  }

  return { phone, address }
}

export function buildProductsText(order) {
  if (!order.items || order.items.length === 0) return 'لا توجد منتجات'
  return order.items.map((item) => `${item.name} (العدد: ${item.quantity})`).join(' | ')
}
