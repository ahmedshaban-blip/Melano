import { formatCurrency } from '../../../catalog/index.js'

export function OrderDrawerTotals({ subtotal, shippingFee, codFee, discount, grandTotal, isCashOnDelivery, paymentMethodLabel, totalRaw }) {
  return (
    <div className="drawer-totals-block" style={{ background: 'var(--color-surface-variant)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
      <h5 className="font-label-md text-on-surface" style={{ marginBottom: '10px', fontSize: '14px', fontWeight: 'bold' }}>
        التفاصيل المالية
      </h5>
      <div className="totals-row" style={{ paddingBottom: '6px', borderBottom: '1px solid var(--color-outline-variant)', marginBottom: '6px' }}>
        <span style={{ fontWeight: 'bold' }}>طريقة الدفع</span>
        <span style={{ fontWeight: 'bold', color: isCashOnDelivery ? 'var(--color-primary)' : 'var(--color-success, #1e7e34)' }}>{paymentMethodLabel}</span>
      </div>
      <div className="totals-row">
        <span>المجموع الفرعي</span>
        <span>{formatCurrency(subtotal)}</span>
      </div>
      <div className="totals-row">
        <span>الشحن</span>
        <span style={shippingFee > 0 ? { color: 'inherit' } : { color: 'var(--color-success, #1e7e34)', fontWeight: '600' }}>
          {shippingFee > 0 ? formatCurrency(shippingFee) : 'مجاني'}
        </span>
      </div>
      {(isCashOnDelivery || codFee > 0) && (
        <div className="totals-row">
          <span>رسوم الدفع عند الاستلام</span>
          <span>{formatCurrency(codFee)}</span>
        </div>
      )}
      {discount > 0 && (
        <div className="totals-row" style={{ color: 'var(--color-success, #1e7e34)' }}>
          <span>خصم العروض</span>
          <span>-{formatCurrency(discount)}</span>
        </div>
      )}
      <div className="totals-row grand-total" style={{ borderTop: '2px dashed var(--color-outline-variant)', paddingTop: '8px', marginTop: '8px' }}>
        <span>الإجمالي</span>
        <span className="total-val" style={{ color: 'var(--color-primary)', fontWeight: '800' }}>{formatCurrency(grandTotal > 0 ? grandTotal : Number(totalRaw || 0))}</span>
      </div>
    </div>
  )
}
