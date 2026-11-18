export function TrendChartAxisLabels({ trends }) {
  return (
    <div style={{
      position: 'absolute',
      bottom: '4px',
      left: 0,
      width: '100%',
      display: 'flex',
      justifyContent: 'space-between',
      paddingInline: '40px',
      boxSizing: 'border-box',
      fontSize: '10px',
      color: 'rgba(77, 70, 53, 0.65)',
      fontWeight: '600'
    }}>
      {trends.length > 0 && (
        <>
          <span>{trends[0].dateLabel}</span>
          {trends.length > 2 && <span>{trends[Math.floor(trends.length / 2)].dateLabel}</span>}
          <span>{trends[trends.length - 1].dateLabel}</span>
        </>
      )}
    </div>
  )
}
