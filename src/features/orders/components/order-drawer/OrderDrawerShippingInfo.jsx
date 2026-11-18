export function OrderDrawerShippingInfo({ order, parts, hasParts }) {
  return (
    <>
      <h5 className="font-label-md text-on-surface" style={{ borderBottom: '1px solid rgba(210, 121, 175, 0.25)', paddingBottom: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: 'bold' }}>
        معلومات الشحن
      </h5>
      <div className="drawer-address-block" style={{ marginBottom: '24px' }}>
        <p className="address-name">{hasParts ? parts[0] : order.client}</p>
        <p style={{ margin: '4px 0' }}>{hasParts ? parts[2] : order.address}</p>
        <p style={{ margin: '4px 0' }} dir="ltr">{hasParts ? parts[1] : (order.phone || 'غير مسجل')}</p>
      </div>
    </>
  )
}
