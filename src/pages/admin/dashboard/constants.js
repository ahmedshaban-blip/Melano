export const defaultMetrics = {
  totalSales: 0,
  totalOrders: 0,
  totalCustomers: 0,
  pendingOrders: 0,
  activeProducts: 0,
  draftProducts: 0,
  lowStockProducts: 0,
  inventoryValue: 0,
  bestSellerName: 'لا يوجد',
  bestSellerFooter: 'لا توجد مبيعات بعد',
  trends: {
    sales: { value: 0, direction: 'flat', currentValue: 0, previousValue: 0 },
    orders: { value: 0, direction: 'flat', currentValue: 0, previousValue: 0 },
    customers: { value: 0, direction: 'flat', currentValue: 0, previousValue: 0 },
  },
}

export function formatArabicDate(dateStr) {
  if (!dateStr) return ''
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(dateStr))
  } catch {
    return dateStr
  }
}

export function formatPreciseArabicDate(dateInput) {
  if (!dateInput) return 'الآن'

  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(dateInput))
  } catch {
    return String(dateInput)
  }
}
