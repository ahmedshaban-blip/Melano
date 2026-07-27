import { useState } from 'react'
import { formatCurrency } from '../../../../services/productService.js'

export function AdminChartSection({ chartData, timePeriod, onPeriodChange }) {
  const [hoveredPoint, setHoveredPoint] = useState(null)

  const chartWidth = 1000
  const chartHeight = 130
  const paddingY = 25

  const maxVal = chartData.length > 0 ? Math.max(...chartData.map(d => d.amount), 0) : 0

  const getX = (index) => {
    if (chartData.length <= 1) return chartWidth / 2
    return (index / (chartData.length - 1)) * chartWidth
  }

  const getY = (val) => {
    if (maxVal === 0) return chartHeight + paddingY
    return chartHeight + paddingY - (val / maxVal) * chartHeight
  }

  const chartPoints = chartData.map((d, i) => ({
    x: getX(i),
    y: getY(d.amount),
    label: d.label,
    shortLabel: d.shortLabel || d.label,
    amount: d.amount,
  }))

  const linePathStr = chartPoints.length > 0
    ? chartPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
    : ''

  const areaPathStr = chartPoints.length > 0
    ? `${linePathStr} L ${chartPoints[chartPoints.length - 1].x} ${chartHeight + paddingY + 15} L ${chartPoints[0].x} ${chartHeight + paddingY + 15} Z`
    : ''

  const labelsToRender = []
  if (chartData.length > 0) {
    if (chartData.length <= 12) {
      chartData.forEach(d => labelsToRender.push(d.shortLabel || d.label))
    } else {
      const step = Math.floor(chartData.length / 5)
      for (let i = 0; i < chartData.length; i += step) {
        if (labelsToRender.length < 5) {
          labelsToRender.push(chartData[i].shortLabel || chartData[i].label)
        }
      }
      const lastLabel = chartData[chartData.length - 1].shortLabel || chartData[chartData.length - 1].label
      if (labelsToRender.length < 6 && !labelsToRender.includes(lastLabel)) {
        labelsToRender.push(lastLabel)
      }
    }
  }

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
        <svg preserveAspectRatio="none" viewBox="0 0 1000 200" style={{ display: 'block', width: '100%', height: '100%' }}>
          <line x1="0" y1="30" x2="1000" y2="30" stroke="rgba(208, 197, 175, 0.08)" strokeWidth="1" />
          <line x1="0" y1="100" x2="1000" y2="100" stroke="rgba(208, 197, 175, 0.08)" strokeWidth="1" />
          <line x1="0" y1="170" x2="1000" y2="170" stroke="rgba(208, 197, 175, 0.08)" strokeWidth="1" />

          {chartPoints.length > 0 && maxVal > 0 ? (
            <>
              <path
                d={areaPathStr}
                fill="url(#chartGrad)"
              />
              <path
                d={linePathStr}
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="3"
              />
              {chartPoints.map((p, idx) => (
                <g key={idx}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={hoveredPoint && hoveredPoint.index === idx ? 6 : 4}
                    fill={hoveredPoint && hoveredPoint.index === idx ? "var(--color-surface-container-lowest)" : "var(--color-primary)"}
                    stroke="var(--color-primary)"
                    strokeWidth="2"
                    style={{ cursor: 'pointer', transition: 'all 0.15s ease' }}
                  />
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="20"
                    fill="transparent"
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => {
                      setHoveredPoint({
                        index: idx,
                        x: p.x,
                        y: p.y,
                        label: p.label,
                        amount: p.amount,
                      })
                    }}
                    onMouseLeave={() => setHoveredPoint(null)}
                  />
                </g>
              ))}
            </>
          ) : (
            <line x1="0" y1="170" x2="1000" y2="170" stroke="var(--color-primary)" strokeWidth="2" strokeDasharray="5,5" />
          )}
          <defs>
            <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.25" />
              <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.0" />
            </linearGradient>
          </defs>
        </svg>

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
          <div
            className="chart-tooltip"
            style={{
              position: 'absolute',
              left: `${(hoveredPoint.x / 1000) * 100}%`,
              top: `${(hoveredPoint.y / 200) * 100}%`,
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
            }}
          >
            <div style={{ fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>{hoveredPoint.label}</div>
            <div style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--color-primary)', marginTop: '2px' }}>
              {formatCurrency(hoveredPoint.amount)}
            </div>
          </div>
        )}

        <div className="axis-labels" style={{ pointerEvents: 'none' }}>
          {labelsToRender.map((label, idx) => (
            <span key={idx}>{label}</span>
          ))}
        </div>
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
