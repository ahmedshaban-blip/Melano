import { useState } from 'react'
import { formatCurrency } from '../../../catalog/index.js'
import {
  buildInventoryExportRows,
  formatInventoryExportTimestamp,
  getInventoryExportColumnWidths,
} from './inventoryDataTransforms.js'

/**
 * Builds and downloads the inventory XLSX. The `xlsx` bundle is imported
 * lazily so it stays out of the initial admin payload.
 */
export function useInventoryExport(sortedProducts) {
  const [isExporting, setIsExporting] = useState(false)

  const handleExport = async () => {
    setIsExporting(true)
    try {
      const XLSX = await import('xlsx')
      const formattedDate = formatInventoryExportTimestamp()

      const aoa = buildInventoryExportRows(sortedProducts, formattedDate, formatCurrency)

      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.aoa_to_sheet(aoa)
      ws['!dir'] = 'rtl'

      ws['!cols'] = getInventoryExportColumnWidths(aoa)

      XLSX.utils.book_append_sheet(wb, ws, 'تقرير المخزون')

      if (!wb.Workbook) wb.Workbook = {}
      if (!wb.Workbook.Views) wb.Workbook.Views = [{}]
      wb.Workbook.Views[0].RTL = true

      XLSX.writeFile(wb, 'تقرير_المخزون_ميلانو.xlsx')
    } catch (err) {
      console.error('Error exporting inventory:', err)
      alert('حدث خطأ أثناء تصدير المخزون.')
    } finally {
      setIsExporting(false)
    }
  }

  return { isExporting, handleExport }
}