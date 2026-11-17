import { formatCurrency } from '../../../catalog/index.js'

export function OrderFinancialSummary({ codFee, discount, grandTotal, isCashOnDelivery, paymentMethodLabel, shippingFee, subtotal }) {
  return (
    <div className="payment-summary" style={{ background: 'var(--color-surface-variant)', padding: '1.25rem', borderRadius: 'var(--radius-lg)' }}>
      <h4 style={{ fontSize: 'var(--font-size-title-sm)', marginBottom: '0.75rem', fontWeight: '700', color: 'var(--color-on-surface)' }}>
        التفاصيل المالية
      </h4>
      <dl className="payment-totals">
        <div style={{ paddingBottom: '0.5rem', borderBottom: '1px solid var(--color-outline-variant)' }}>
          <dt style={{ fontWeight: '600', color: 'var(--color-on-surface)' }}>طريقة الدفع</dt>
          <dd style={{ fontWeight: '700', color: isCashOnDelivery ? 'var(--color-primary)' : 'var(--color-success, #1e7e34)' }}>
            {paymentMethodLabel}
          </dd>
        </div>
        <div>
          <dt>المجموع الفرعي</dt>
          <dd>{formatCurrency(subtotal)}</dd>
        </div>
        <div>
          <dt>الشحن</dt>
          <dd style={shippingFee === 0 ? { color: 'var(--color-success, #1e7e34)', fontWeight: 'bold' } : {}}>
            {shippingFee === 0 ? 'مجاني' : formatCurrency(shippingFee)}
          </dd>
        </div>
        {(isCashOnDelivery || codFee > 0) && (
          <div>
            <dt>رسوم الدفع عند الاستلام</dt>
            <dd>{formatCurrency(codFee)}</dd>
          </div>
        )}
        {discount > 0 && (
          <div>
            <dt style={{ color: 'var(--color-success, #1e7e34)' }}>خصم العروض</dt>
            <dd style={{ color: 'var(--color-success, #1e7e34)' }}>-{formatCurrency(discount)}</dd>
          </div>
        )}
        <div className="payment-totals__grand">
          <dt>الإجمالي</dt>
          <dd>{formatCurrency(grandTotal)}</dd>
        </div>
      </dl>
    </div>
  )
}