export function OrderInfoGrid({ order }) {
  return (
    <div className="order-details-info-grid" style={{ marginBottom: '1.5rem' }}>
      <div className="order-info-block order-info-block--wide">
        <span>عنوان الشحن</span>
        <p style={{ whiteSpace: 'pre-line' }}>{(order.address ?? order.shipping_address) || 'غير محدد'}</p>
      </div>
    </div>
  )
}