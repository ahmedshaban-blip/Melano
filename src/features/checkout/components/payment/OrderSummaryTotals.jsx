import { formatCurrency } from '../../../catalog/index.js'
import { resolvePaymentMethodLabel } from '../../paymentUtils.js'

export function OrderSummaryTotals({
  subtotal,
  shippingFee,
  codFee,
  paymentMethod,
  total,
  discount,
  paymentMethodLabel,
}) {
  return (
    <dl className="payment-totals">
      <div>
        <dt>المجموع الفرعي</dt>
        <dd>{formatCurrency(subtotal)}</dd>
      </div>
      <div>
        <dt>مصاريف الشحن</dt>
        <dd style={shippingFee === 0 ? { color: 'var(--color-success, #1e7e34)', fontWeight: 'bold' } : {}}>
          {shippingFee === 0 ? 'مجاني' : formatCurrency(shippingFee)}
        </dd>
      </div>
      {paymentMethod === 'cash' && codFee > 0 && (
        <div>
          <dt>رسوم الدفع عند الاستلام</dt>
          <dd>{formatCurrency(codFee)}</dd>
        </div>
      )}
      {discount > 0 && (
        <div>
          <dt>خصم العروض</dt>
          <dd>− {formatCurrency(discount)}</dd>
        </div>
      )}
      <div className="payment-totals__grand">
        <dt>الإجمالي</dt>
        <dd>{formatCurrency(total)}</dd>
      </div>
      <div>
        <dt>طريقة الدفع</dt>
        <dd>{paymentMethodLabel || resolvePaymentMethodLabel(paymentMethod)}</dd>
      </div>
    </dl>
  )
}
