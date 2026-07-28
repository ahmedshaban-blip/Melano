import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import CopyrightNotice from '../../components/common/CopyrightNotice.jsx'
import { useAnalyticsData } from './analytics/hooks/useAnalyticsData.js'
import { AnalyticsHeader } from './analytics/components/AnalyticsHeader.jsx'
import { AnalyticsMetricsGrid } from './analytics/components/AnalyticsMetricsGrid.jsx'
import { AnalyticsChartSection } from './analytics/components/AnalyticsChartSection.jsx'
import { AnalyticsBreakdownCards } from './analytics/components/AnalyticsBreakdownCards.jsx'
import { AnalyticsTables } from './analytics/components/AnalyticsTables.jsx'

export default function AnalyticsPage() {
  const {
    timePeriod,
    setTimePeriod,
    customStart,
    setCustomStart,
    customEnd,
    setCustomEnd,
    setAppliedCustomStart,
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
  } = useAnalyticsData()

  return (
    <AdminLayout title="تحليلات الأداء المتقدمة">
      <AnalyticsHeader
        getPeriodLabel={getPeriodLabel}
        isDatePickerOpen={isDatePickerOpen}
        setIsDatePickerOpen={setIsDatePickerOpen}
        timePeriod={timePeriod}
        setTimePeriod={setTimePeriod}
        customStart={customStart}
        setCustomStart={setCustomStart}
        customEnd={customEnd}
        setCustomEnd={setCustomEnd}
        setAppliedCustomStart={setAppliedCustomStart}
        setAppliedCustomEnd={setAppliedCustomEnd}
      />

      {errorMsg && (
        <div className="luxury-dashboard-card" style={{ marginBottom: '24px', color: 'var(--color-error)', padding: '16px' }}>
          {errorMsg}
        </div>
      )}

      <AnalyticsMetricsGrid
        metrics={data.metrics}
        isLoading={isLoading}
      />

      <AnalyticsChartSection
        chartMode={chartMode}
        setChartMode={setChartMode}
        isLoading={isLoading}
        trends={trends}
        areaPath={areaPath}
        linePath={linePath}
        chartPoints={chartPoints}
        hoveredPointIndex={hoveredPointIndex}
        setHoveredPointIndex={setHoveredPointIndex}
        categorySales={data.categorySales}
      />

      <AnalyticsBreakdownCards
        orderStatusDistribution={data.orderStatusDistribution}
        brandSales={data.brandSales}
        isLoading={isLoading}
      />

      <AnalyticsTables
        topProducts={data.topProducts}
        wishlistInsights={data.wishlistInsights}
        topCustomers={data.topCustomers}
        isLoading={isLoading}
      />

      <footer className="admin-footer-copyright">
        <CopyrightNotice />
      </footer>
    </AdminLayout>
  )
}
