import { useState } from 'react'
import { getWhatsAppPhone } from '../../paymentUtils.js'
import { Icon } from '../../WalletProofUpload.jsx'

/**
 * The order number is the one artifact the customer must carry away from
 * checkout (it is how they confirm the order over WhatsApp). Treat it as a
 * keepsake: legible, selectable, and copyable, with in-place confirmation.
 */
function OrderNumberChip({ orderNumber }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(String(orderNumber))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="payment-order-number">
      <span className="payment-order-number__value">{orderNumber}</span>
      <button
        type="button"
        className="payment-order-number__copy"
        onClick={handleCopy}
        aria-label="نسخ رقم الطلب"
      >
        <Icon>{copied ? 'check' : 'content_copy'}</Icon>
        <span>{copied ? 'تم النسخ' : 'نسخ'}</span>
      </button>
    </div>
  )
}

function CashConfirmationNotice({ confirmedOrderNumber, customerPhone }) {
  return (
    <div style={{
      background: 'var(--color-surface-container-low)',
      border: '1px solid var(--color-outline-variant)',
      padding: 'var(--space-3)',
      borderRadius: 'var(--radius-md)',
      marginBlock: 'var(--space-2)',
      width: '100%',
      display: 'grid',
      gap: 'var(--space-2)',
      textAlign: 'center'
    }}>
      <div style={{ display: 'flex', gap: 'var(--space-1)', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
        <Icon>info</Icon>
        <strong style={{ fontSize: 'var(--font-size-label-md)' }}>تأكيد الطلب مطلوب:</strong>
      </div>
      <p style={{ margin: 0, color: 'var(--color-on-surface)', fontSize: 'var(--font-size-body-md)', fontWeight: '600', lineHeight: 1.5 }}>
        برجاء ارسال رسالة الي خدمة العملاء لتاكيد الطلب وارسال رقم الطلب
      </p>
      <OrderNumberChip orderNumber={confirmedOrderNumber} />
      <p style={{ margin: 0, color: 'var(--color-on-surface-variant)', fontSize: 'var(--font-size-label-sm)' }}>
        (يرجى الاحتفاظ برقم الطلب لتأكيده مع خدمة العملاء)
      </p>
      <a
        className="payment-whatsapp"
        href={`https://wa.me/${getWhatsAppPhone(customerPhone)}?text=${encodeURIComponent(`مرحباً خدمة العملاء، أود تأكيد طلبي رقم: ${confirmedOrderNumber} (الدفع عند الاستلام)`)}`}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: 'flex',
          marginTop: 'var(--space-1)',
          textDecoration: 'none',
          borderRadius: 'var(--radius-md)',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '2.75rem',
          width: '100%'
        }}
      >
        <Icon style={{ marginLeft: 'var(--space-1)' }}>chat</Icon>
        تأكيد رقم الطلب عبر واتساب
      </a>
    </div>
  )
}

function WalletConfirmationNotice({ confirmedOrderNumber, customerPhone }) {
  return (
    <div style={{
      background: 'var(--color-surface-container-low)',
      border: '1px solid var(--color-outline-variant)',
      padding: 'var(--space-3)',
      borderRadius: 'var(--radius-md)',
      marginBlock: 'var(--space-2)',
      width: '100%',
      display: 'grid',
      gap: 'var(--space-2)',
      textAlign: 'center'
    }}>
      <div style={{ display: 'flex', gap: 'var(--space-1)', alignItems: 'center', justifyContent: 'center', color: 'var(--color-primary)' }}>
        <Icon>info</Icon>
        <strong style={{ fontSize: 'var(--font-size-label-md)' }}>تأكيد الدفع مطلوب:</strong>
      </div>
      <p style={{ margin: 0, color: 'var(--color-on-surface)', fontSize: 'var(--font-size-body-md)', fontWeight: '600', lineHeight: 1.5 }}>
        برجاء إرسال صورة التحويل لخدمة العملاء مع رقم الطلب لتأكيد الدفع
      </p>
      <OrderNumberChip orderNumber={confirmedOrderNumber} />
      <p style={{ margin: 0, color: 'var(--color-on-surface-variant)', fontSize: 'var(--font-size-label-sm)' }}>
        (يرجى إرفاق لقطة شاشة لعملية التحويل الناجحة مع رقم الطلب)
      </p>
      <a
        className="payment-whatsapp"
        href={`https://wa.me/${getWhatsAppPhone(customerPhone)}?text=${encodeURIComponent(`مرحباً خدمة العملاء، أود تأكيد الدفع لطلبي رقم: ${confirmedOrderNumber} (المحافظ الإلكترونية). مرفق صورة التحويل:`)}`}
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: 'flex',
          marginTop: 'var(--space-1)',
          textDecoration: 'none',
          borderRadius: 'var(--radius-md)',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '2.75rem',
          width: '100%'
        }}
      >
        <Icon style={{ marginLeft: 'var(--space-1)' }}>chat</Icon>
        إرسال صورة التحويل عبر واتساب
      </a>
    </div>
  )
}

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
