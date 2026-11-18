export function TrendChartSvg({ areaPath, linePath, chartPoints, hoveredPointIndex, setHoveredPointIndex }) {
  return (
    <svg preserveAspectRatio="none" viewBox="0 0 1000 220" style={{ width: '100%', height: '100%' }}>
      <defs>
        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.25" />
          <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.00" />
        </linearGradient>
      </defs>

      {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
        const y = 30 + r * 140
        return (
          <line
            key={i}
            x1="40"
            y1={y}
            x2="960"
            y2={y}
            stroke="rgba(210, 121, 175, 0.12)"
            strokeWidth="1"
          />
        )
      })}

      {areaPath && (
        <path d={areaPath} fill="url(#chartGradient)" />
      )}

      {linePath && (
        <path d={linePath} fill="none" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      )}

      {hoveredPointIndex !== null && chartPoints[hoveredPointIndex] && (
        <line
          x1={chartPoints[hoveredPointIndex].x}
          y1="30"
          x2={chartPoints[hoveredPointIndex].x}
          y2="200"
          stroke="rgba(var(--color-primary-rgb), 0.3)"
          strokeDasharray="4 4"
          strokeWidth="1.5"
        />
      )}

      {chartPoints.map((p, idx) => (
        <g key={idx}>
          <circle
            cx={p.x}
            cy={p.y}
            r={hoveredPointIndex === idx ? 7 : 4}
            fill={hoveredPointIndex === idx ? "var(--color-primary-container)" : "var(--color-primary)"}
            stroke="var(--color-primary)"
            strokeWidth={hoveredPointIndex === idx ? 3 : 1.5}
            style={{ cursor: 'pointer', transition: 'r 0.15s ease' }}
            onMouseEnter={() => setHoveredPointIndex(idx)}
            onMouseLeave={() => setHoveredPointIndex(null)}
          />
          <circle
            cx={p.x}
            cy={p.y}
            r="20"
            fill="transparent"
            style={{ cursor: 'pointer' }}
            onMouseEnter={() => setHoveredPointIndex(idx)}
            onMouseLeave={() => setHoveredPointIndex(null)}
          />
        </g>
      ))}
    </svg>
  )
}
