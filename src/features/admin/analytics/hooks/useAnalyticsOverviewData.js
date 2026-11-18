import { useEffect, useState } from 'react'
import { fetchAnalyticsOverview } from '../services/analyticsService.js'

const createEmptyAnalyticsData = () => ({
  metrics: { totalSales: 0, totalOrders: 0, averageOrderValue: 0, newCustomers: 0, wishlistAdditions: 0, loyaltySignups: 0 },
  salesTrends: [],
  categorySales: [],
  orderStatusDistribution: [],
  topProducts: [],
  topCustomers: [],
  wishlistInsights: [],
  brandSales: []
})

/**
 * Loads the analytics overview for the active period. Kept separate from the
 * view state so each hook stays small; the loading/timer behaviour is unchanged.
 */
export function useAnalyticsOverviewData(timePeriod, appliedCustomStart, appliedCustomEnd) {
  const [isLoading, setIsLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [data, setData] = useState(createEmptyAnalyticsData)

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

  return { isLoading, errorMsg, data }
}
