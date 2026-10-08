import { formatCurrency } from '../../catalog/index.js'
import { orderStatusLabels } from '../services/orderService.js'

const EXPORT_HEADERS = [
  'رقم الطلب',
  'تاريخ الطلب',
  'اسم العميل',
  'رقم الهاتف',
  'عنوان الشحن بالكامل',
  'المنتجات المطلوبة',
  'المجموع الفرعي',
  'رسوم الشحن',
  'إجمالي الطلب الكلي',
  'حالة الطلب',
]

// Keeps the summary rows the same width as EXPORT_HEADERS.
const EMPTY_TRAILING_CELLS = ['', '', '', '', '', '', '', '']

/**
 * Legacy orders store phone + address as a single `phone|city|address` string.
 * Unpack it for the export sheet, falling back to the raw fields.
 */
export function resolveExportContact(order) {
  let phone = order.phone || '-'
  let address = order.address || '-'

  if (order.address && order.address.includes('|')) {
    const parts = order.address.split('|').map((part) => part.trim())
    if (parts.length >= 3) {
      phone = parts[1]
      address = parts[2]
    }
  }

  return { phone, address }
}

export function buildProductsText(order) {
  if (!order.items || order.items.length === 0) return 'لا توجد منتجات'
  return order.items.map((item) => `${item.name} (العدد: ${item.quantity})`).join(' | ')
}

export function buildOrdersExportAoa(orders = [], formattedDate) {
  const aoa = [
    ['ميلانو لمستحضرات التجميل الفاخرة - تقرير سجل الطلبات التفصيلي'],
    [`تاريخ التصدير: ${formattedDate}`],
    [],
  ]

  aoa.push(EXPORT_HEADERS)

  let totalSalesAmount = 0

  orders.forEach((order) => {
    totalSalesAmount += order.totalRaw || 0

    const { phone, address } = resolveExportContact(order)

    aoa.push([
      `#${order.id}`,
      order.date,
      order.client,
      phone,
      address,
      buildProductsText(order),
      order.subtotal,
      order.shippingFee,
      order.total,
      orderStatusLabels[order.status] || order.status,
    ])
  })

  aoa.push([])
  aoa.push(['إجمالي عدد الطلبات', `${orders.length} طلب`, ...EMPTY_TRAILING_CELLS])
  aoa.push(['إجمالي قيمة المبيعات', formatCurrency(totalSalesAmount), ...EMPTY_TRAILING_CELLS])

  return { aoa, totalSalesAmount }
}

export function computeColumnWidths(aoa = []) {
  const colWidths = []

  aoa.forEach((row, rIdx) => {
    row.forEach((val, cIdx) => {
      const len = rIdx < 3 ? 10 : String(val || '').length
      const wch = Math.max(len + 4, 12)
      if (!colWidths[cIdx] || colWidths[cIdx] < wch) {
        colWidths[cIdx] = wch
      }
    })
  })

  return colWidths.map((wch) => ({ wch }))
}

export function formatExportDate(date = new Date()) {
  return new Intl.DateTimeFormat('ar-EG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}