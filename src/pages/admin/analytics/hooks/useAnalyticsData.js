import { useEffect, useState } from 'react'
import { fetchAnalyticsOverview } from '../../../../services/analyticsService.js'

function formatArabicDate(dateStr) {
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

export function useAnalyticsData() {
  const [timePeriod, setTimePeriod] = useState('30-days')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [appliedCustomStart, setAppliedCustomStart] = useState(null)
  const [appliedCustomEnd, setAppliedCustomEnd] = useState(null)
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)

  const [chartMode, setChartMode] = useState('sales')
  const [hoveredPointIndex, setHoveredPointIndex] = useState(null)

  const [isLoading, setIsLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [data, setData] = useState({
    metrics: { totalSales: 0, totalOrders: 0, averageOrderValue: 0, newCustomers: 0, wishlistAdditions: 0, loyaltySignups: 0 },
    salesTrends: [],
    categorySales: [],
    orderStatusDistribution: [],
    topProducts: [],
    topCustomers: [],
    wishlistInsights: [],
    brandSales: []
  })

  useEffect(() => {
    let isMounted = true

    const timer = setTimeout(() => {
      if (isMounted) {
        setIsLoading(true)
        setErrorMsg('')
      }
    }, 0)

    async function loadData() {
      try {
        const result = await fetchAnalyticsOverview(timePeriod, appliedCustomStart, appliedCustomEnd)
        if (isMounted) {
          setData(result)
        }
      } catch (err) {
        console.error('Error loading analytics:', err)
        if (isMounted) {
          setErrorMsg(err.message || 'حدث خطأ أثناء تحميل تحليلات قاعدة البيانات.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadData()

    return () => {
      isMounted = false
      clearTimeout(timer)
    }
  }, [timePeriod, appliedCustomStart, appliedCustomEnd])

  const getPeriodLabel = () => {
    if (timePeriod === 'all') return 'جميع الأوقات'
    if (timePeriod === '7-days') return 'آخر 7 أيام'
    if (timePeriod === '30-days') return 'آخر 30 يوماً'
    if (timePeriod === 'year') return 'السنة الحالية'
    if (timePeriod === 'custom' && appliedCustomStart) {
      if (appliedCustomEnd) {
        return `${formatArabicDate(appliedCustomStart)} - ${formatArabicDate(appliedCustomEnd)}`
      }
      return `منذ ${formatArabicDate(appliedCustomStart)}`
    }
    return 'تحديد الفترة'
  }

  const trends = data.salesTrends || []
  const maxVal = trends.length > 0 ? Math.max(...trends.map(t => chartMode === 'sales' ? t.sales : t.orders), 1) : 1

  const chartPoints = trends.map((t, idx) => {
    const x = trends.length > 1 ? (idx / (trends.length - 1)) * 880 + 60 : 500
    const value = chartMode === 'sales' ? t.sales : t.orders
    const y = 200 - (value / maxVal) * 150
    return { x, y, label: t.dateLabel, value }
  })

  let linePath = ''
  let areaPath = ''
  if (chartPoints.length > 0) {
    linePath = chartPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
    areaPath = `${linePath} L ${chartPoints[chartPoints.length - 1].x} 200 L ${chartPoints[0].x} 200 Z`
  }

  return {
    timePeriod,
    setTimePeriod,
    customStart,
    setCustomStart,
    customEnd,
    setCustomEnd,
    appliedCustomStart,
    setAppliedCustomStart,
    appliedCustomEnd,
    setAppliedCustomEnd,
    isDatePickerOpen,
    setIsDatePickerOpen,
    chartMode,
    setChartMode,
    hoveredPointIndex,
    setHoveredPointIndex,
    isLoading,
    errorMsg,
    data,
    getPeriodLabel,
    trends,
    chartPoints,
    linePath,
    areaPath,
  }
}
