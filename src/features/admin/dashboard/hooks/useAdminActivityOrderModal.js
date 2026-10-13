import { useState } from 'react'
import { fetchActivityOrder } from '../services/dashboardService.js'
import { orderFromRow, updateOrderStatus } from '../../../orders/index.js'

/**
 * Owns the admin activity feed's "open an order" modal: fetches the single
 * order row behind an `order-*` notification and exposes it as the
 * `orderFromRow` view model.
 *
 * The view model carries `orders.payment_method` and the four persisted
 * breakdown columns, which is all `calculateOrderFinancials` needs to render
 * the invoice verbatim. This hook therefore derives nothing from the
 * `total - items` gap: that heuristic lives in one place
 * (`orderFinancialsService`) and only runs for pre-migration rows.
 */
export function useAdminActivityOrderModal(markAsRead, setRefreshKey) {
  const [selectedActivityOrder, setSelectedActivityOrder] = useState(null)
  const [isOrderModalLoading, setIsOrderModalLoading] = useState(false)
  const [orderModalError, setOrderModalError] = useState('')
  const [isUpdatingModalOrderStatus, setIsUpdatingModalOrderStatus] = useState(false)
  const [associatedNotificationId, setAssociatedNotificationId] = useState(null)

  const handleActivityClick = async (event) => {
    if (!event.id.startsWith('order-')) return

    const orderId = event.id.substring(6)
    setSelectedActivityOrder(null)
    setIsOrderModalLoading(true)
    setOrderModalError('')
    setAssociatedNotificationId(event.id)

    if (!event.isRead) {
      markAsRead(event.id)
    }

    try {
      const { data, error } = await fetchActivityOrder(orderId)

      if (error) throw error
      if (!data) throw new Error('الطلب غير موجود في قاعدة البيانات.')

      setSelectedActivityOrder(orderFromRow(data))
    } catch (err) {
      console.error('Failed to fetch order details for activity:', err)
      setOrderModalError(err.message || 'تعذر تحميل تفاصيل الطلب.')
    } finally {
      setIsOrderModalLoading(false)
    }
  }

  const handleModalStatusChanged = async (orderId, newStatus) => {
    if (!selectedActivityOrder) return
    setIsUpdatingModalOrderStatus(true)
    try {
      await updateOrderStatus(orderId, newStatus)
      setSelectedActivityOrder(prev => prev ? { ...prev, status: newStatus } : null)
      setRefreshKey(prev => prev + 1)
    } catch (err) {
      console.error('Failed to update order status from modal:', err)
      alert(err.message || 'تعذر تحديث حالة الطلب.')
    } finally {
      setIsUpdatingModalOrderStatus(false)
    }
  }

  return {
    selectedActivityOrder,
    setSelectedActivityOrder,
    isOrderModalLoading,
    setIsOrderModalLoading,
    orderModalError,
    setOrderModalError,
    isUpdatingModalOrderStatus,
    associatedNotificationId,
    handleActivityClick,
    handleModalStatusChanged,
  }
}
