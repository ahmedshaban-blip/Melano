export const CHART_WIDTH = 1000
export const CHART_HEIGHT = 130
export const CHART_PADDING_Y = 25

function buildLabels(chartData) {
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
  return labelsToRender
}

export function buildChartGeometry(chartData) {
  const maxVal = chartData.length > 0 ? Math.max(...chartData.map(d => d.amount), 0) : 0

  const getX = (index) => {
    if (chartData.length <= 1) return CHART_WIDTH / 2
    return (index / (chartData.length - 1)) * CHART_WIDTH
  }

  const getY = (val) => {
    if (maxVal === 0) return CHART_HEIGHT + CHART_PADDING_Y
    return CHART_HEIGHT + CHART_PADDING_Y - (val / maxVal) * CHART_HEIGHT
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
    ? `${linePathStr} L ${chartPoints[chartPoints.length - 1].x} ${CHART_HEIGHT + CHART_PADDING_Y + 15} L ${chartPoints[0].x} ${CHART_HEIGHT + CHART_PADDING_Y + 15} Z`
    : ''

  return {
    maxVal,
    chartPoints,
    linePathStr,
    areaPathStr,
    labelsToRender: buildLabels(chartData),
  }
}
