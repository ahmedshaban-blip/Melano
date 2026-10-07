import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import {
  orderFromRow,
  orderRows,
  orderStatusLabels,
  updateOrderStatus,
} from '../../../../services/orderService.js'
import { formatCurrency, normalizeArabic } from '../../../../services/productService.js'

export function useOrdersData({ pageSize: initialPageSize = 20 } = {}) {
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
    const targetStatus = nextStatus === statusFilter ? 'all' : (nextStatus || 'all')
    setLocalStatusFilter(targetStatus)
    const nextParams = new URLSearchParams(searchParams)
    if (targetStatus === 'all') {
      nextParams.delete('status')
    } else {
      nextParams.set('status', targetStatus)
    }
    setSearchParams(nextParams, { replace: true })
  }

  const newOrders = orders.filter((order) => order.status === 'new').length
  const processingOrders = orders.filter((order) => order.status === 'processing').length
  const shippedOrders = orders.filter((order) => order.status === 'shipped').length
  const deliveredOrders = orders.filter((order) => order.status === 'delivered').length
  const completedOrders = deliveredOrders
  const cancelledOrders = orders.filter((order) => order.status === 'cancelled').length
  const pendingOrders = newOrders + processingOrders

  const filteredOrders = orders.filter((order) => {
    // 1. Status Filter matching
    if (statusFilter && statusFilter !== 'all') {
      const normFilter = normalizeArabic(statusFilter)
      const normStatusKey = normalizeArabic(order.status)
      const normStatusLabel = normalizeArabic(orderStatusLabels[order.status] || '')

      const statusMatches =
        order.status === statusFilter ||
        normStatusKey === normFilter ||
        normStatusLabel === normFilter ||
        normStatusLabel.includes(normFilter) ||
        normFilter.includes(normStatusLabel)

      if (!statusMatches) return false
    }

    // 2. Search Term matching
    if (searchTerm && searchTerm.trim()) {
      const term = normalizeArabic(searchTerm)
      const normId = normalizeArabic(order.id)
      const normClient = normalizeArabic(order.client)
      const normPhone = order.phone || ''
      const normAddress = normalizeArabic(order.address || '')
      const normStatusKey = normalizeArabic(order.status)
      const normStatusLabel = normalizeArabic(orderStatusLabels[order.status] || '')
      const itemsMatch = (order.items || []).some((item) => normalizeArabic(item.name).includes(term))

      const searchMatches =
        normId.includes(term) ||
        normClient.includes(term) ||
        normPhone.includes(term) ||
        normAddress.includes(term) ||
        normStatusKey.includes(term) ||
        normStatusLabel.includes(term) ||
        itemsMatch

      if (!searchMatches) return false
    }

    return true
  })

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
        setOrders(mapped)
        setTotalCount(Array.isArray(result) ? mapped.length : (result.totalCount ?? mapped.length))
        setHasMore(Array.isArray(result) ? false : Boolean(result.hasMore))
      } catch (ordersLoadError) {
        if (isMounted) {
          setErrorMessage(ordersLoadError.message || 'تعذر تحميل الطلبات من قاعدة البيانات.')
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
    const targetOrderId = searchParams.get('orderId')
    const targetOrderNum = searchParams.get('orderNumber')

    if ((targetOrderId || targetOrderNum) && orders.length > 0) {
      const found = orders.find(
        (o) =>
          (targetOrderId && (o.rowId === targetOrderId || o.id === targetOrderId)) ||
          (targetOrderNum && (o.id === targetOrderNum || o.id.includes(targetOrderNum)))
      )
      if (found) {
        // مزامنة مع نظام خارجي (URL deep-link عبر ?orderId=) — external sync, not render-derived state.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedOrder(found)
        setIsDrawerOpen(true)
      }
    }
  }, [location.search, orders, searchParams])

  const handleSetIsDrawerOpen = (open) => {
    setIsDrawerOpen(open)
    if (!open && (searchParams.has('orderId') || searchParams.has('orderNumber'))) {
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('orderId')
      nextParams.delete('orderNumber')
      setSearchParams(nextParams, { replace: true })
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
        const originalOrder = previousOrders.find((o) => o.rowId === orderId)
        setSelectedOrder(originalOrder || selectedOrder)
      }
      setErrorMessage(statusError.message || 'تعذر تحديث حالة الطلب.')
    }
  }

  const handleExport = async () => {
    setIsExporting(true)
    try {
      const XLSX = await import('xlsx')
      const formattedDate = new Intl.DateTimeFormat('ar-EG', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date())

      const aoa = [
        ['ميلانو لمستحضرات التجميل الفاخرة - تقرير سجل الطلبات التفصيلي'],
        [`تاريخ التصدير: ${formattedDate}`],
        []
      ]

      const headers = [
        'رقم الطلب',
        'تاريخ الطلب',
        'اسم العميل',
        'رقم الهاتف',
        'عنوان الشحن بالكامل',
        'المنتجات المطلوبة',
        'المجموع الفرعي',
        'رسوم الشحن',
        'إجمالي الطلب الكلي',
        'حالة الطلب'
      ]
      aoa.push(headers)

      let totalSalesAmount = 0

      filteredOrders.forEach((order) => {
        const totalRaw = order.totalRaw || 0
        totalSalesAmount += totalRaw

        let displayPhone = order.phone || '-'
        let displayAddress = order.address || '-'
        if (order.address && order.address.includes('|')) {
          const parts = order.address.split('|').map(p => p.trim())
          if (parts.length >= 3) {
            displayPhone = parts[1]
            displayAddress = parts[2]
          }
        }

        const productsText = order.items && order.items.length > 0
          ? order.items.map(item => `${item.name} (العدد: ${item.quantity})`).join(' | ')
          : 'لا توجد منتجات'

        const statusLabel = orderStatusLabels[order.status] || order.status

        aoa.push([
          `#${order.id}`,
          order.date,
          order.client,
          displayPhone,
          displayAddress,
          productsText,
          order.subtotal,
          order.shippingFee,
          order.total,
          statusLabel
        ])
      })

      aoa.push([])
      aoa.push(['إجمالي عدد الطلبات', `${filteredOrders.length} طلب`, '', '', '', '', '', '', '', ''])
      aoa.push(['إجمالي قيمة المبيعات', formatCurrency(totalSalesAmount), '', '', '', '', '', '', '', ''])

      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.aoa_to_sheet(aoa)
      ws['!dir'] = 'rtl'

      const colWidths = []
      aoa.forEach((row, rIdx) => {
        row.forEach((val, cIdx) => {
          const valStr = String(val || '')
          let len = valStr.length
          if (rIdx < 3) len = 10
          const wch = Math.max(len + 4, 12)
          if (!colWidths[cIdx] || colWidths[cIdx] < wch) {
            colWidths[cIdx] = wch
          }
        })
      })
      ws['!cols'] = colWidths.map(w => ({ wch: w }))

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
