export function TrendChartHeader({ chartMode, setChartMode }) {
  return (
    <div className="chart-header">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <h4>تحليلات النمو والاتجاه</h4>
        <p style={{ fontSize: '11px', color: 'var(--color-on-surface-variant)', margin: 0 }}>مقارنة تطور المبيعات والطلبات خلال الفترة المحددة</p>
      </div>
      <div style={{
        display: 'flex',
        backgroundColor: 'var(--color-surface-container-high)',
        padding: '4px',
        borderRadius: 'var(--radius-lg)'
      }}>
        <button
          onClick={() => setChartMode('sales')}
          style={{
            padding: '6px 16px',
            background: chartMode === 'sales' ? 'var(--color-surface-container-lowest)' : 'transparent',
            color: chartMode === 'sales' ? 'var(--color-primary)' : 'var(--color-on-surface-variant)',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            fontWeight: chartMode === 'sales' ? 'bold' : 'normal',
            fontSize: '12px',
            transition: 'all 0.15s ease'
          }}
        >
          الإيرادات (ج.م.)
        </button>
        <button
          onClick={() => setChartMode('orders')}
          style={{
            padding: '6px 16px',
            background: chartMode === 'orders' ? 'var(--color-surface-container-lowest)' : 'transparent',
            color: chartMode === 'orders' ? 'var(--color-primary)' : 'var(--color-on-surface-variant)',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            cursor: 'pointer',
            fontWeight: chartMode === 'orders' ? 'bold' : 'normal',
            fontSize: '12px',
            transition: 'all 0.15s ease'
          }}
        >
          الطلبات (عدد)
        </button>
      </div>
    </div>
  )
}
