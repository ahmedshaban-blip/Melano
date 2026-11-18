import { getWhatsAppPhone } from '../../paymentUtils.js'
import { Icon } from '../../WalletProofUpload.jsx'
import { OrderNumberChip } from './OrderNumberChip.jsx'

export function WalletConfirmationNotice({ confirmedOrderNumber, customerPhone }) {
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
