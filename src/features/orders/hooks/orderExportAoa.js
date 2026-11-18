import { formatCurrency } from '../../catalog/index.js'
import { orderStatusLabels } from '../services/orderService.js'
import { EMPTY_TRAILING_CELLS, EXPORT_HEADERS } from './orderExport.constants.js'
import { buildProductsText, resolveExportContact } from './orderExportCells.js'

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
