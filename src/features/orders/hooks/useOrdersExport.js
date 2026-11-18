import { useState } from 'react'
import { buildOrdersExportAoa, computeColumnWidths, formatExportDate } from './orderExport.js'

/** Owns the Excel export flow (lazy `xlsx` import + write) for the orders list. */
export function useOrdersExport({ filteredOrders }) {
  const [isExporting, setIsExporting] = useState(false)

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

  return { isExporting, handleExport }
}
