import { trendLabel } from '../../../../services/dashboardService.js'

export function TrendIndicator({ trend }) {
  const icon = trend.direction === 'down' ? 'arrow_downward' : trend.direction === 'up' ? 'arrow_upward' : 'remove'
  const color = trend.direction === 'down' ? 'var(--color-error)' : undefined

  return (
    <span className="trend-indicator" style={color ? { color } : undefined}>
      {trendLabel(trend)} <span className="material-symbols-outlined text-[16px] mr-1">{icon}</span>
    </span>
  )
}
