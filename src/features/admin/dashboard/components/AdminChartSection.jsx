import { useState } from 'react'
import { buildChartGeometry } from './chart/chartGeometry.js'
import { RevenueChartSvg } from './chart/RevenueChartSvg.jsx'
import { ChartTooltip } from './chart/ChartTooltip.jsx'
import { ChartAxisLabels } from './chart/ChartAxisLabels.jsx'

export function AdminChartSection({ chartData, timePeriod, onPeriodChange }) {
  const [hoveredPoint, setHoveredPoint] = useState(null)

  const { maxVal, chartPoints, linePathStr, areaPathStr, labelsToRender } = buildChartGeometry(chartData)

  return (
    <div className="revenue-chart-card-wrapper">
      <div className="chart-header">
        <h4>تحليل الإيرادات</h4>
        <select
          className="chart-select"
          value={timePeriod}
          onChange={onPeriodChange}
        >
          <option value="all">جميع الأوقات</option>
          <option value="7-days">آخر 7 أيام</option>
          <option value="30-days">آخر 30 يوماً</option>
          <option value="year">السنة الحالية</option>
          {timePeriod === 'custom' && (
            <option value="custom">فترة مخصصة</option>
          )}
        </select>
      </div>
      <div className="chart-canvas" style={{ position: 'relative' }}>
        <RevenueChartSvg
          chartPoints={chartPoints}
          linePathStr={linePathStr}
          areaPathStr={areaPathStr}
          maxVal={maxVal}
          hoveredPoint={hoveredPoint}
          onHover={setHoveredPoint}
        />

        {maxVal === 0 && (
          <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            color: 'var(--color-on-surface-variant)',
            fontSize: '14px',
            fontWeight: '500',
            pointerEvents: 'none',
            direction: 'rtl'
          }}>
            لا توجد مبيعات مسجلة في هذه الفترة
          </div>
        )}

        {hoveredPoint && (
          <ChartTooltip hoveredPoint={hoveredPoint} />
        )}

        <ChartAxisLabels labelsToRender={labelsToRender} />
      </div>
      <div className="chart-legend" style={{ direction: 'rtl' }}>
        <div className="legend-item">
          <span className="dot" style={{ backgroundColor: 'var(--color-primary)' }}></span>
          <span>إجمالي المبيعات (ج.م.)</span>
        </div>
      </div>
    </div>
  )
}
