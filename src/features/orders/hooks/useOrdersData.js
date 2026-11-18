import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { orderFromRow, orderRows, updateOrderStatus } from '../services/orderService.js'
import { countOrdersByStatus } from './orderCounts.js'
import { filterOrders } from './orderFilters.js'
import {
  buildOrdersExportAoa,
  computeColumnWidths,
  formatExportDate,
} from './orderExport.js'
import {
  findOrderByTargetParams,
  hasOrderTargetParam,
  toggleStatusParam,
  withStatusParam,
  withoutOrderTargetParams,
} from './orderUrlParams.js'

const DEFAULT_ORDERS_ERROR = 'تعذر تحميل الطلبات من قاعدة البيانات.'
const DEFAULT_STATUS_ERROR = 'تعذر تحديث حالة الطلب.'

export function useOrdersData({ pageSize: initialPageSize = 10 } = {}) {
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [orders, setOrders] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [localStatusFilter, setLocalStatusFilter] = useState('all')
  const statusFilter = searchParams.get('status') || localStatusFilter
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [isExporting, setIsExporting] = useState(false)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [totalCount, setTotalCount] = useState(0)
  const [hasMore, setHasMore] = useState(false)

  const handleSetStatusFilter = (nextStatus) => {
    const targetStatus = toggleStatusParam(nextStatus, statusFilter)
    setLocalStatusFilter(targetStatus)
    setSearchParams(withStatusParam(searchParams, targetStatus), { replace: true })
  }

  const {
    new: newOrders,
    processing: processingOrders,
    shipped: shippedOrders,
    delivered: deliveredOrders,
    completed: completedOrders,
    cancelled: cancelledOrders,
    pending: pendingOrders,
  } = countOrdersByStatus(orders)

  const filteredOrders = filterOrders(orders, { statusFilter, searchTerm })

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

  // React to URL query params changes (e.g. from Command Palette or direct links)
  useEffect(() => {
    const found = findOrderByTargetParams(orders, searchParams)
    if (found) {
      // مزامنة مع نظام خارجي (URL deep-link عبر ?orderId=) — external sync, not render-derived state.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedOrder(found)
      setIsDrawerOpen(true)
    }
  }, [location.search, orders, searchParams])

  const handleSetIsDrawerOpen = (open) => {
    setIsDrawerOpen(open)
    if (!open && hasOrderTargetParam(searchParams)) {
      setSearchParams(withoutOrderTargetParams(searchParams), { replace: true })
    }
  }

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

  const handleExport = async () => {
    setIsExporting(true)
    try {
      const XLSX = await import('xlsx')
      const { aoa } = buildOrdersExportAoa(filteredOrders, formatExportDate())

      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.aoa_to_sheet(aoa)
      ws['!dir'] = 'rtl'
      ws['!cols'] = computeColumnWidths(aoa)

      XLSX.utils.book_append_sheet(wb, ws, 'سجل الطلبات')

      if (!wb.Workbook) wb.Workbook = {}
      if (!wb.Workbook.Views) wb.Workbook.Views = [{}]
      wb.Workbook.Views[0].RTL = true

      XLSX.writeFile(wb, 'تقرير_الطلبات_ميلانو.xlsx')
    } catch (err) {
      console.error('Error exporting orders:', err)
      alert('حدث خطأ أثناء تصدير الطلبات.')
    } finally {
      setIsExporting(false)
    }
  }

  const rowClicked = (order) => {
    setSelectedOrder(order)
    setIsDrawerOpen(true)
  }

  return {
    orders,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter: handleSetStatusFilter,
    selectedOrder,
    setSelectedOrder,
    isDrawerOpen,
    setIsDrawerOpen: handleSetIsDrawerOpen,
    isLoading,
    errorMessage,
    isExporting,
    totalOrders: totalCount || orders.length,
    page,
    setPage,
    pageSize,
    setPageSize,
    totalCount,
    hasMore,
    newOrders,
    processingOrders,
    pendingOrders,
    shippedOrders,
    deliveredOrders,
    completedOrders,
    cancelledOrders,
    filteredOrders,
    statusChanged,
    handleExport,
    rowClicked,
  }
}