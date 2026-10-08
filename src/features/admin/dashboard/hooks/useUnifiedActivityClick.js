import { useState } from 'react'
import { fetchCustomerById } from '../../../account/index.js'
import { productRow, dashboardProductFromRow, productImageUrlFallback } from '../../../catalog/index.js'

const CUSTOMER_ID_PREFIX = /^customer-/
const PRODUCT_ID_PREFIX = /^(stock|product)-/

const ORDER_EVENT_TYPES = ['orders', 'order']
const STOCK_EVENT_TYPES = ['stock', 'products']
const CUSTOMER_EVENT_TYPES = ['customers', 'customer']

const FALLBACK_STOCK_STATUS = 'مخزون منخفض'
const FALLBACK_STOCK_STATUS_CLASS = 'status-low'
const FALLBACK_STOCK_QUANTITY = 5

function isOrderEvent(event, eventId) {
  return eventId.startsWith('order-') || ORDER_EVENT_TYPES.includes(event.type)
}

function isStockEvent(event, eventId) {
  return (
    eventId.startsWith('stock-') ||
    eventId.startsWith('product-') ||
    Boolean(event.productId) ||
    STOCK_EVENT_TYPES.includes(event.type)
  )
}

function isCustomerEvent(event, eventId) {
  return eventId.startsWith('customer-') || CUSTOMER_EVENT_TYPES.includes(event.type)
}

function fallbackRestockProduct(rawProductId, title) {
  return {
    id: rawProductId || 'prod-1',
    title: title || 'منتج ميلانو',
    status: FALLBACK_STOCK_STATUS,
    statusClass: FALLBACK_STOCK_STATUS_CLASS,
    quantity: FALLBACK_STOCK_QUANTITY,
    imageUrl: productImageUrlFallback(),
  }
}

/**
 * Routes a realtime activity event to the modal it belongs to: orders open the
 * order tracker, stock events open the restock modal, and customer events open
 * the client card.
 *
 * Stock events are the soft one — the event may reference a product that is not
 * in the current spotlight window, so it falls back to the loaded product, then
 * to a synthetic low-stock row when the database is unreachable, keeping the
 * restock flow reachable instead of dropping the click.
 */
export function useUnifiedActivityClick({
  spotlightProducts,
  markAsRead,
  handleActivityClick,
  setSelectedRestockProduct,
}) {
  const [selectedClientModal, setSelectedClientModal] = useState(null)

  const handleUnifiedActivityClick = async (event) => {
    if (!event) return

    const eventId = String(event.id || '')
    if (event.isRead === false && markAsRead) {
      markAsRead(eventId)
    }

    if (isOrderEvent(event, eventId)) {
      await handleActivityClick(event)
      return
    }

    if (isStockEvent(event, eventId)) {
      const rawProductId = event.productId || event.entityId || eventId.replace(PRODUCT_ID_PREFIX, '')
      try {
        let product = spotlightProducts.find(p => p.id === rawProductId)
        if (!product && rawProductId) {
          const rawRow = await productRow(rawProductId)
          if (rawRow) {
            product = dashboardProductFromRow(rawRow)
          }
        }
        if (!product && spotlightProducts.length > 0) {
          product = spotlightProducts[0]
        }
        if (product) {
          setSelectedRestockProduct(product)
        } else {
          // Fallback product object if DB is offline or mock
          setSelectedRestockProduct(fallbackRestockProduct(rawProductId, event.title))
        }
      } catch (err) {
        console.error('Error opening product restock modal:', err)
        if (spotlightProducts.length > 0) {
          setSelectedRestockProduct(spotlightProducts[0])
        }
      }
      return
    }

    if (isCustomerEvent(event, eventId)) {
      const customerId = event.entityId || eventId.replace(CUSTOMER_ID_PREFIX, '')
      const fallbackCustomer = { full_name: event.title, phone: event.desc || 'غير مسجل' }
      try {
        const customer = await fetchCustomerById(customerId)
        setSelectedClientModal(customer || fallbackCustomer)
      } catch {
        setSelectedClientModal(fallbackCustomer)
      }
    }
  }

  return { selectedClientModal, setSelectedClientModal, handleUnifiedActivityClick }
}