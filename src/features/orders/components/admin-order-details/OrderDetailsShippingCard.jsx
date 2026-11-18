export function OrderDetailsShippingCard({ order }) {
  return (
    <div style={{ border: '1px solid rgba(210, 121, 175, 0.2)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
      <h5 style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--color-primary)', fontWeight: 'bold' }}>عنوان الشحن والتسليم</h5>
      <p style={{ margin: 0, fontSize: '13px', lineHeight: '1.6' }}>{order.address || 'غير محدد'}</p>
      {order.notes && (
        <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: 'var(--color-on-surface-variant)', background: 'var(--color-surface-container-low)', padding: '8px 12px', borderRadius: '6px' }}>
          <strong>ملاحظات العميل:</strong> {order.notes}
        </p>
      )}
    </div>
  )
}
