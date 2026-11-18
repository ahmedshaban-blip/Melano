import { formatCurrency } from '../../../catalog/index.js'

export function OrderDetailsPriceBreakdown({ order, subtotal, shippingFee, codFee, discount, grandTotal, isCashOnDelivery }) {
  return (
    <div style={{ backgroundColor: 'var(--color-surface-container-low)', padding: '16px', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <h5 style={{ margin: '0 0 4px 0', fontSize: '13px', fontWeight: 'bold', color: 'var(--color-on-surface)' }}>التفاصيل المالية</h5>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
        <span>المجموع الفرعي</span>
        <span>{formatCurrency(subtotal)}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
        <span>الشحن</span>
        <span style={shippingFee === 0 ? { color: 'var(--color-success, #1e7e34)', fontWeight: '600' } : { color: 'inherit' }}>
          {shippingFee > 0 ? formatCurrency(shippingFee) : 'مجاني'}
        </span>
      </div>
      {(isCashOnDelivery || codFee > 0) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
          <span>رسوم الدفع عند الاستلام</span>
          <span>{formatCurrency(codFee)}</span>
        </div>
      )}
      {discount > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--color-success, #1e7e34)' }}>
          <span>خصم العروض</span>
          <span>-{formatCurrency(discount)}</span>
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', fontWeight: '800', borderTop: '2px dashed var(--color-outline-variant)', paddingTop: '8px', marginTop: '4px', color: 'var(--color-primary)' }}>
        <span>الإجمالي</span>
        <span>{formatCurrency(grandTotal > 0 ? grandTotal : Number(order.totalRaw || 0))}</span>
      </div>
    </div>
  )
}
