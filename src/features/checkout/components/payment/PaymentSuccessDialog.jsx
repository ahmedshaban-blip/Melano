import { Icon } from '../../WalletProofUpload.jsx'
import { CashConfirmationNotice } from './CashConfirmationNotice.jsx'
import { WalletConfirmationNotice } from './WalletConfirmationNotice.jsx'

export default function PaymentSuccessDialog({
  confirmedOrderNumber,
  customerPhone,
  onClose,
  paymentMethod,
}) {
  return (
    <div className="payment-success" role="status" aria-live="polite">
      <div className="payment-success__backdrop" onClick={onClose} />
      <section className="payment-success__dialog">
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق النافذة"
          style={{
            position: 'absolute',
            top: 'var(--space-2)',
            right: 'var(--space-2)',
            border: 0,
            background: 'transparent',
            cursor: 'pointer',
            padding: 'var(--space-1)',
            display: 'inline-flex',
            color: 'var(--color-on-surface-variant)'
          }}
        >
          <Icon>close</Icon>
        </button>
        <Icon>check_circle</Icon>
        <h2>تم تأكيد الطلب</h2>
        <p>شكراً لاختياركم ميلانو. تم تقديم طلبكم رقم <strong style={{ color: 'var(--color-primary)', fontSize: '1.1em' }}>{confirmedOrderNumber}</strong> بنجاح.</p>

        {paymentMethod === 'cash' && (
          <CashConfirmationNotice confirmedOrderNumber={confirmedOrderNumber} customerPhone={customerPhone} />
        )}

        {paymentMethod === 'wallet' && (
          <WalletConfirmationNotice confirmedOrderNumber={confirmedOrderNumber} customerPhone={customerPhone} />
        )}

        <a href="/collection" style={{ width: '100%', marginTop: 'var(--space-2)' }}>العودة للتسوق</a>
      </section>
    </div>
  )
}
