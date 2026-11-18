import { TrendChartCard } from './analytics-chart/TrendChartCard.jsx'
import { CategorySalesCard } from './analytics-chart/CategorySalesCard.jsx'

export function AnalyticsChartSection({
  chartMode,
  setChartMode,
  isLoading,
  trends,
  areaPath,
  linePath,
  chartPoints,
  hoveredPointIndex,
  setHoveredPointIndex,
  categorySales,
}) {
  return (
    <section className="dashboard-details-grid" style={{ marginBottom: '24px' }}>
      {/* Trend Area/Line Chart */}
      <TrendChartCard
        chartMode={chartMode}
        setChartMode={setChartMode}
        isLoading={isLoading}
        trends={trends}
        areaPath={areaPath}
        linePath={linePath}
        chartPoints={chartPoints}
        hoveredPointIndex={hoveredPointIndex}
        setHoveredPointIndex={setHoveredPointIndex}
      />

      {/* Category Sales Breakdown */}
      <CategorySalesCard isLoading={isLoading} categorySales={categorySales} />
    </section>
  )
}
