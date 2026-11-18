import { Icon } from './PaymentIcon.jsx'

export function CashOnDeliveryNote() {
  return (
    <div className="payment-cash-note" style={{ display: 'grid', gap: 'var(--space-2)' }}>
      <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-start' }}>
        <Icon>payments</Icon>
        <p style={{ margin: 0 }}>ستقوم بدفع قيمة طلبك نقداً في لحظة التسليم. يرجى التأكد من توفر المبلغ المطلوب لتسهيل عملية الاستلام.</p>
      </div>
      <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'flex-start', borderTop: '1px solid var(--color-outline-variant)', paddingTop: 'var(--space-2)', marginTop: 'var(--space-1)' }}>
        <Icon style={{ color: 'var(--color-primary)' }}>info</Icon>
        <p style={{ margin: 0, fontWeight: '600', color: 'var(--color-primary)' }}>
          برجاء ارسال رسالة الي خدمة العملاء لتاكيد الطلب وارسال رقم الطلب. (يرجى الاحتفاظ برقم الطلب عند إتمامه لتأكيده).
        </p>
      </div>
    </div>
  )
}
