import { useEffect, useState } from 'react'
import { orderFromRow, orderRows } from '../services/orderService.js'
import { DEFAULT_ORDERS_ERROR } from './ordersErrorMessages.js'

/** Owns the orders list state and its server-paginated loader. */
export function useOrdersListData({ page, pageSize }) {
  const [orders, setOrders] = useState([])
  const [totalCount, setTotalCount] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  // Load orders with server-side pagination
  useEffect(() => {
    let isMounted = true

    async function loadOrders() {
      setIsLoading(true)
      try {
        const result = await orderRows({ page, pageSize })
        if (!isMounted) return
        // Backward compatible: paginated shape { rows, totalCount, hasMore } or legacy array
        const rows = Array.isArray(result) ? result : (result.rows || [])
        const mapped = rows.map(orderFromRow)
        // Incremental loading: append each server page to the already-loaded rows
        // so the table grows as the user scrolls. Page 0 replaces the list.
        setOrders((prev) => (page === 0 ? mapped : [...prev, ...mapped]))
        setTotalCount(Array.isArray(result) ? mapped.length : (result.totalCount ?? mapped.length))
        setHasMore(Array.isArray(result) ? false : Boolean(result.hasMore))
      } catch (ordersLoadError) {
        if (isMounted) {
          setErrorMessage(ordersLoadError.message || DEFAULT_ORDERS_ERROR)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadOrders()

    return () => {
      isMounted = false
    }
  }, [page, pageSize])

  return { orders, setOrders, totalCount, hasMore, isLoading, errorMessage, setErrorMessage }
}
