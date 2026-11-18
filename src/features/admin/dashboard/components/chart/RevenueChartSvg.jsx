export function RevenueChartSvg({ chartPoints, linePathStr, areaPathStr, maxVal, hoveredPoint, onHover }) {
  return (
    <svg preserveAspectRatio="none" viewBox="0 0 1000 200" style={{ display: 'block', width: '100%', height: '100%' }}>
      <line x1="0" y1="30" x2="1000" y2="30" stroke="rgba(210, 121, 175, 0.08)" strokeWidth="1" />
      <line x1="0" y1="100" x2="1000" y2="100" stroke="rgba(210, 121, 175, 0.08)" strokeWidth="1" />
      <line x1="0" y1="170" x2="1000" y2="170" stroke="rgba(210, 121, 175, 0.08)" strokeWidth="1" />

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
                  onHover({
                    index: idx,
                    x: p.x,
                    y: p.y,
                    label: p.label,
                    amount: p.amount,
                  })
                }}
                onMouseLeave={() => onHover(null)}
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
  )
}
