import { productImageUrlFallback } from '../../../catalog/index.js'

export const CUSTOMER_ID_PREFIX = /^customer-/
export const PRODUCT_ID_PREFIX = /^(stock|product)-/

const ORDER_EVENT_TYPES = ['orders', 'order']
const STOCK_EVENT_TYPES = ['stock', 'products']
const CUSTOMER_EVENT_TYPES = ['customers', 'customer']

const FALLBACK_STOCK_STATUS = 'مخزون منخفض'
const FALLBACK_STOCK_STATUS_CLASS = 'status-low'
const FALLBACK_STOCK_QUANTITY = 5

export function isOrderEvent(event, eventId) {
  return eventId.startsWith('order-') || ORDER_EVENT_TYPES.includes(event.type)
}

export function isStockEvent(event, eventId) {
  return (
    eventId.startsWith('stock-') ||
    eventId.startsWith('product-') ||
    Boolean(event.productId) ||
    STOCK_EVENT_TYPES.includes(event.type)
  )
}

export function isCustomerEvent(event, eventId) {
  return eventId.startsWith('customer-') || CUSTOMER_EVENT_TYPES.includes(event.type)
}

export function fallbackRestockProduct(rawProductId, title) {
  return {
    id: rawProductId || 'prod-1',
    title: title || 'منتج ميلانو',
    status: FALLBACK_STOCK_STATUS,
    statusClass: FALLBACK_STOCK_STATUS_CLASS,
    quantity: FALLBACK_STOCK_QUANTITY,
    imageUrl: productImageUrlFallback(),
  }
}
