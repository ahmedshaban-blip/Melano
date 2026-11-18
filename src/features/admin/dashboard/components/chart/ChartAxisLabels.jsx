export function ChartAxisLabels({ labelsToRender }) {
  return (
    <div className="axis-labels" style={{ pointerEvents: 'none' }}>
      {labelsToRender.map((label, idx) => (
        <span key={idx}>{label}</span>
      ))}
    </div>
  )
}
