import { useState } from 'react'
import { getPeriodLabel } from './analyticsPeriodLabel.js'
import { buildChartPoints, buildChartPaths } from './analyticsChartGeometry.js'
import { useAnalyticsOverviewData } from './useAnalyticsOverviewData.js'

export function useAnalyticsData() {
  const [timePeriod, setTimePeriod] = useState('30-days')
  const [customStart, setCustomStart] = useState('')
  const [customEnd, setCustomEnd] = useState('')
  const [appliedCustomStart, setAppliedCustomStart] = useState(null)
  const [appliedCustomEnd, setAppliedCustomEnd] = useState(null)
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)

  const [chartMode, setChartMode] = useState('sales')
  const [hoveredPointIndex, setHoveredPointIndex] = useState(null)

  const { isLoading, errorMsg, data } = useAnalyticsOverviewData(timePeriod, appliedCustomStart, appliedCustomEnd)

  const periodLabel = getPeriodLabel(timePeriod, appliedCustomStart, appliedCustomEnd)
  const getPeriodLabelForView = () => periodLabel

  const trends = data.salesTrends || []
  const chartPoints = buildChartPoints(trends, chartMode)
  const { linePath, areaPath } = buildChartPaths(chartPoints)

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
    getPeriodLabel: getPeriodLabelForView,
    trends,
    chartPoints,
    linePath,
    areaPath,
  }
}
