import { formatCurrency, productImageUrlFallback } from '../catalog/index.js'
import { resolvePaymentMethodLabel } from './paymentUtils.js'
import { OptimizedImage } from '../../shared/ui/OptimizedImage.jsx'

export default function OrderSummaryPanel({
  activeItems,
  shippingFee,
  subtotal,
  total,
  codFee,
  paymentMethod,
  freeShippingThreshold,
  discount = 0,
  paymentMethodLabel,
}) {
  return (
    <aside className="payment-summary" aria-label="ملخص الطلب">
      <h2>ملخص الطلب</h2>
      <div className="payment-summary__items">
        {activeItems.map((cartLine) => (
          <article className="payment-summary-item" key={cartLine.id}>
            <div className="payment-summary-item__image">
              <OptimizedImage src={cartLine.product.imageUrl || productImageUrlFallback()} alt={cartLine.product.imageAlt} width="80" height="96" widths={[80, 160]} sizes="80px" />
            </div>
            <div>
              <h3>{cartLine.product.title}</h3>
              <p>{cartLine.detail}</p>
              <strong>{formatCurrency(cartLine.product.price * cartLine.quantity)}</strong>
            </div>
          </article>
        ))}
      </div>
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
      {shippingFee === 0 && (
        <div className="payment-shipping-alert" style={{
          marginTop: '1.25rem',
          padding: '0.85rem 1rem',
          border: '1px solid rgba(210, 121, 175, 0.2)',
          borderRadius: '8px',
          background: 'rgba(231, 183, 213, 0.08)',
          display: 'flex',
          gap: '0.75rem',
          alignItems: 'flex-start'
        }}>
          <span className="material-symbols-outlined" style={{
            color: 'var(--color-primary)',
            fontSize: '20px',
            marginTop: '2px'
          }}>
            workspace_premium
          </span>
          <div style={{ display: 'grid', gap: '0.25rem' }}>
            <strong style={{
              color: 'var(--color-primary)',
              fontSize: '0.85rem',
              fontWeight: '700'
            }}>
              تهانينا! لقد حصلت على شحن مجاني
            </strong>
            <p style={{
              margin: 0,
              fontSize: '0.75rem',
              color: 'var(--color-on-surface-variant)',
              lineHeight: '1.5'
            }}>
              طلبك مؤهل للحصول على توصيل مجاني بالكامل لأن إجمالي قيمة المنتجات تجاوز الحد الأدنى البالغ {formatCurrency(freeShippingThreshold)}.
            </p>
          </div>
        </div>
      )}
    </aside>
  )
}
