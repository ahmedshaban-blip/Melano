import { TrendChartHeader } from './TrendChartHeader.jsx'
import { TrendChartSvg } from './TrendChartSvg.jsx'
import { TrendChartAxisLabels } from './TrendChartAxisLabels.jsx'
import { TrendChartTooltip } from './TrendChartTooltip.jsx'
import { TrendChartLegend } from './TrendChartLegend.jsx'

export function TrendChartCard({
  chartMode,
  setChartMode,
  isLoading,
  trends,
  areaPath,
  linePath,
  chartPoints,
  hoveredPointIndex,
  setHoveredPointIndex,
}) {
  return (
    <div className="revenue-chart-card-wrapper" style={{ minHeight: '380px', display: 'flex', flexDirection: 'column' }}>
      <TrendChartHeader chartMode={chartMode} setChartMode={setChartMode} />

      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative' }}>
        {isLoading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '220px', color: 'var(--color-on-surface-variant)' }}>
            جاري حساب الاتجاهات...
          </div>
        ) : trends.length === 0 ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '220px', color: 'var(--color-on-surface-variant)' }}>
            لا توجد بيانات متاحة لعرض الرسم البياني.
          </div>
        ) : (
          <div className="chart-canvas" style={{ height: '220px', borderBottom: '1px solid rgba(210, 121, 175, 0.25)', position: 'relative' }}>
            <TrendChartSvg
              areaPath={areaPath}
              linePath={linePath}
              chartPoints={chartPoints}
              hoveredPointIndex={hoveredPointIndex}
              setHoveredPointIndex={setHoveredPointIndex}
            />
            <TrendChartAxisLabels trends={trends} />
            <TrendChartTooltip
              hoveredPointIndex={hoveredPointIndex}
              chartPoints={chartPoints}
              chartMode={chartMode}
            />
          </div>
        )}

        <TrendChartLegend chartMode={chartMode} />
      </div>
    </div>
  )
}
