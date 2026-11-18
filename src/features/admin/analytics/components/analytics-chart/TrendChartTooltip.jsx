import { formatCurrency } from '../../../../catalog/index.js'

export function TrendChartTooltip({ hoveredPointIndex, chartPoints, chartMode }) {
  if (hoveredPointIndex === null || !chartPoints[hoveredPointIndex]) return null

  return (
    <div style={{
      position: 'absolute',
      top: chartPoints[hoveredPointIndex].y - 65,
      left: `${(chartPoints[hoveredPointIndex].x / 1000) * 100}%`,
      transform: 'translateX(-50%)',
      backgroundColor: 'var(--admin-color-inverse-surface)',
      color: 'var(--admin-color-inverse-on-surface)',
      padding: '6px 12px',
      borderRadius: 'var(--radius-md)',
      boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
      fontSize: '11px',
      pointerEvents: 'none',
      zIndex: 10,
      whiteSpace: 'nowrap',
      border: '1px solid rgba(255, 255, 255, 0.1)'
    }}>
      <div style={{ fontWeight: 'bold', marginBottom: '2px', color: 'var(--admin-color-primary-fixed)' }}>
        {chartPoints[hoveredPointIndex].label}
      </div>
      <div>
        {chartMode === 'sales'
          ? `${formatCurrency(chartPoints[hoveredPointIndex].value)}`
          : `${chartPoints[hoveredPointIndex].value} طلبات`
        }
      </div>
    </div>
  )
}
