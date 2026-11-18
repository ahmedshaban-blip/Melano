import { formatCurrency } from '../../../catalog/index.js'

export function FreeShippingAlert({ freeShippingThreshold }) {
  return (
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
  )
}
