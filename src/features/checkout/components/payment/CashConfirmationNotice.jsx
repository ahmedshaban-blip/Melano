import { getWhatsAppPhone } from '../../paymentUtils.js'
import { Icon } from '../../WalletProofUpload.jsx'
import { OrderNumberChip } from './OrderNumberChip.jsx'

export function CashConfirmationNotice({ confirmedOrderNumber, customerPhone }) {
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
