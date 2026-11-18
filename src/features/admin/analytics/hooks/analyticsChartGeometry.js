/**
 * SVG chart geometry for the analytics trend chart. Pure maths kept out of the
 * state hook so the plotting rules stay testable and the hook stays small.
 *
 * @module hooks/analyticsChartGeometry
 */

export function buildChartPoints(trends, chartMode) {
  const maxVal = trends.length > 0 ? Math.max(...trends.map(t => chartMode === 'sales' ? t.sales : t.orders), 1) : 1

  return trends.map((t, idx) => {
    const x = trends.length > 1 ? (idx / (trends.length - 1)) * 880 + 60 : 500
    const value = chartMode === 'sales' ? t.sales : t.orders
    const y = 200 - (value / maxVal) * 150
    return { x, y, label: t.dateLabel, value }
  })
}

export function buildChartPaths(chartPoints) {
  let linePath = ''
  let areaPath = ''
  if (chartPoints.length > 0) {
    linePath = chartPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
    areaPath = `${linePath} L ${chartPoints[chartPoints.length - 1].x} 200 L ${chartPoints[0].x} 200 Z`
  }
  return { linePath, areaPath }
}
