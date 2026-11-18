export function OrderStatusCard({ orderStatusDistribution, isLoading }) {
  return (
    <div className="revenue-chart-card-wrapper" style={{ padding: '24px' }}>
      <h4>حالة الطلبات الفترية</h4>
      <p style={{ fontSize: '11px', color: 'var(--color-on-surface-variant)', marginTop: '-8px', marginBottom: '20px' }}>
        توزيع الطلبات المنشأة بناءً على حالة المعالجة الحالية
      </p>

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '20px' }}>تحميل الحالات...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {orderStatusDistribution.map((status, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{
                width: '12px',
                height: '12px',
                borderRadius: '50%',
                backgroundColor: status.color,
                flexShrink: 0
              }}></span>
              <span style={{ fontSize: '13px', width: '90px', fontWeight: '500' }}>{status.label}</span>
              <div style={{
                flexGrow: 1,
                height: '6px',
                backgroundColor: 'var(--color-surface-container-high)',
                borderRadius: 'var(--radius-full)',
                overflow: 'hidden'
              }}>
                <div style={{
                  width: `${status.percentage}%`,
                  height: '100%',
                  backgroundColor: status.color,
                  borderRadius: 'var(--radius-full)'
                }}></div>
              </div>
              <span style={{ fontSize: '12px', fontWeight: 'bold', width: '60px', textAlign: 'left' }}>
                {status.count} ({status.percentage.toFixed(0)}%)
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
