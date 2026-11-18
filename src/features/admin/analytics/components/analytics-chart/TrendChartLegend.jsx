export function TrendChartLegend({ chartMode }) {
  return (
    <div style={{
      display: 'flex',
      gap: '20px',
      padding: '12px 12px 0 12px',
      fontSize: '12px',
      color: 'var(--color-on-surface-variant)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--color-primary)', display: 'inline-block' }}></span>
        <span>{chartMode === 'sales' ? 'إجمالي المبيعات بالفترة' : 'إجمالي عدد الطلبات'}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span style={{ width: '10px', height: '1px', borderTop: '1px dashed rgba(208,197,175,0.8)', display: 'inline-block' }}></span>
        <span>متوسط خط الإرشاد</span>
      </div>
    </div>
  )
}
