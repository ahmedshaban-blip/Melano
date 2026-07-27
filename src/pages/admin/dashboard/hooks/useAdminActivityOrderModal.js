import { useState } from 'react'
import { supabase } from '../../../../lib/supabaseClient.js'
import { orderFromRow, updateOrderStatus } from '../../../../services/orderService.js'

export function useAdminActivityOrderModal(shippingFeeInput, codFeeInput, markAsRead, setRefreshKey) {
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
      const { data, error } = await supabase
        .from('orders')
        .select('*, customers(*), order_items(*)')
        .eq('id', orderId)
        .single()

      if (error) throw error
      if (!data) throw new Error('الطلب غير موجود في قاعدة البيانات.')

      const formatted = orderFromRow(data)

      const itemsSubtotal = data.order_items
        ? data.order_items.reduce((sum, item) => sum + Number(item?.unit_price || 0) * (item?.quantity || 0), 0)
        : Number(data.total_amount || 0)
      const diff = Number(data.total_amount || 0) - itemsSubtotal

      const dbShippingFee = Number(shippingFeeInput || 50)
      const dbCodFee = Number(codFeeInput || 15)

      let resolvedShippingFee = 0
      let resolvedCodFee = 0
      let resolvedPaymentMethod = 'wallet'

      if (diff > 0) {
        if (Math.abs(diff - dbCodFee) < 0.01) {
          resolvedShippingFee = 0
          resolvedCodFee = dbCodFee
          resolvedPaymentMethod = 'cash'
        } else if (Math.abs(diff - dbShippingFee) < 0.01) {
          resolvedShippingFee = dbShippingFee
          resolvedCodFee = 0
          resolvedPaymentMethod = 'wallet'
        } else if (Math.abs(diff - (dbShippingFee + dbCodFee)) < 0.01) {
          resolvedShippingFee = dbShippingFee
          resolvedCodFee = dbCodFee
          resolvedPaymentMethod = 'cash'
        } else {
          if (diff >= dbShippingFee) {
            resolvedShippingFee = dbShippingFee
            resolvedCodFee = diff - dbShippingFee
            resolvedPaymentMethod = resolvedCodFee > 0 ? 'cash' : 'wallet'
          } else {
            resolvedShippingFee = 0
            resolvedCodFee = diff
            resolvedPaymentMethod = 'cash'
          }
        }
      }

      formatted.resolvedShippingFee = resolvedShippingFee
      formatted.resolvedCodFee = resolvedCodFee
      formatted.paymentMethod = resolvedPaymentMethod

      setSelectedActivityOrder(formatted)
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
