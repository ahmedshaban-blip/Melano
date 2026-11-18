import { updateOrderStatus } from '../services/orderService.js'
import { DEFAULT_STATUS_ERROR } from './ordersErrorMessages.js'

/** Optimistic status update with rollback of both list and selected order. */
export function useOrdersStatusChange({ orders, setOrders, selectedOrder, setSelectedOrder, setErrorMessage }) {
  const statusChanged = async (orderId, status) => {
    setErrorMessage('')
    const previousOrders = orders
    const updatedOrders = orders.map((order) => (order.rowId === orderId ? { ...order, status } : order))
    setOrders(updatedOrders)

    if (selectedOrder?.rowId === orderId) {
      setSelectedOrder({ ...selectedOrder, status })
    }

    try {
      await updateOrderStatus(orderId, status)
    } catch (statusError) {
      setOrders(previousOrders)
      if (selectedOrder?.rowId === orderId) {
        const originalOrder = previousOrders.find((order) => order.rowId === orderId)
        setSelectedOrder(originalOrder || selectedOrder)
      }
      setErrorMessage(statusError.message || DEFAULT_STATUS_ERROR)
    }
  }

  return statusChanged
}
