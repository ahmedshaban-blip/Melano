import { useState } from 'react'
import { exportDashboardToExcel } from '../services/dashboardService.js'

export function useDashboardExport({ timePeriod, appliedCustomStart, appliedCustomEnd }) {
  const [isExporting, setIsExporting] = useState(false)

  const handleExport = async () => {
    setIsExporting(true)
    try {
      await exportDashboardToExcel(timePeriod, appliedCustomStart, appliedCustomEnd)
    } catch (err) {
      console.error(err)
      alert('حدث خطأ أثناء تصدير البيانات.')
    } finally {
      setIsExporting(false)
    }
  }

  return { isExporting, handleExport }
}
