import { useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { countOrdersByStatus } from './orderCounts.js'
import { filterOrders } from './orderFilters.js'
import { useOrdersListData } from './useOrdersListData.js'
import { useOrdersDrawer } from './useOrdersDrawer.js'
import { useOrdersExport } from './useOrdersExport.js'
import { useOrdersStatusChange } from './useOrdersStatusChange.js'
import { useOrdersStatusFilter } from './useOrdersStatusFilter.js'

export function useOrdersData({ pageSize: initialPageSize = 10 } = {}) {
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(initialPageSize)

  const { statusFilter, setStatusFilter } = useOrdersStatusFilter(searchParams, setSearchParams)
  const { orders, setOrders, totalCount, hasMore, isLoading, errorMessage, setErrorMessage } = useOrdersListData({ page, pageSize })
  const { selectedOrder, setSelectedOrder, isDrawerOpen, setIsDrawerOpen, rowClicked } = useOrdersDrawer({ orders, searchParams, setSearchParams, location })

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

  const { isExporting, handleExport } = useOrdersExport({ filteredOrders })
  const statusChanged = useOrdersStatusChange({ orders, setOrders, selectedOrder, setSelectedOrder, setErrorMessage })

  return {
    orders,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    selectedOrder,
    setSelectedOrder,
    isDrawerOpen,
    setIsDrawerOpen,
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
