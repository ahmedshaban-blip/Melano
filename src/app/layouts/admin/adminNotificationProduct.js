import { productImageUrlFallback } from '../../../features/catalog/index.js'

// A notification may reference a product that no longer resolves to a row (it
// was deleted, or the payload is partial). Fall back to a synthetic low-stock
// product so the restock modal still opens with something actionable.
export function fallbackRestockProduct({ productId, title, imageUrl }) {
  return {
    id: productId,
    title: title || 'منتج ميلانو',
    status: 'مخزون منخفض',
    statusClass: 'status-low',
    quantity: 5,
    imageUrl: imageUrl || productImageUrlFallback()
  }
}

// Extract a product id from a notification's various payload shapes.
export function notificationProductId(item) {
  return item.productId || item.entityId || (item.id ? String(item.id).replace(/^(stock|product)-/, '') : null)
}
