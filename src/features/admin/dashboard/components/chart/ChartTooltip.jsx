import { formatCurrency } from '../../../../catalog/index.js'

const TOOLTIP_STYLE = {
  position: 'absolute',
  transform: 'translate(-50%, -125%)',
  backgroundColor: 'var(--color-surface-container-high)',
  border: '1px solid var(--color-primary)',
  padding: '8px 12px',
  borderRadius: 'var(--radius-md)',
  boxShadow: 'var(--admin-shadow-luxury)',
  zIndex: 10,
  pointerEvents: 'none',
  whiteSpace: 'nowrap',
  direction: 'rtl'
}

export function ChartTooltip({ hoveredPoint }) {
  return (
    <div
      className="chart-tooltip"
      style={{
        ...TOOLTIP_STYLE,
        left: `${(hoveredPoint.x / 1000) * 100}%`,
        top: `${(hoveredPoint.y / 200) * 100}%`,
      }}
    >
      <div style={{ fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>{hoveredPoint.label}</div>
      <div style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--color-primary)', marginTop: '2px' }}>
        {formatCurrency(hoveredPoint.amount)}
      </div>
    </div>
  )
}
