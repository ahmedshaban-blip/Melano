export function OrderDetailsItemsTable({ order }) {
  return (
    <div>
      <h5 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: 'bold' }}>عناصر الطلب ({order.items ? order.items.length : 0})</h5>
      <div style={{ border: '1px solid rgba(210, 121, 175, 0.2)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
          <thead>
            <tr style={{ backgroundColor: 'var(--color-surface-container-low)', textAlign: 'right' }}>
              <th style={{ padding: '10px 12px' }}>المنتج</th>
              <th style={{ padding: '10px 12px', textAlign: 'center' }}>الكمية</th>
              <th style={{ padding: '10px 12px', textAlign: 'left' }}>السعر</th>
            </tr>
          </thead>
          <tbody>
            {order.items && order.items.map((item, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid rgba(210, 121, 175, 0.1)' }}>
                <td style={{ padding: '10px 12px', fontWeight: 'bold' }}>{item.name}</td>
                <td style={{ padding: '10px 12px', textAlign: 'center' }}>{item.quantity}</td>
                <td style={{ padding: '10px 12px', textAlign: 'left' }}>{item.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
