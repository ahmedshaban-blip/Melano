import { formatPreciseArabicDate } from '../../../../shared/utils/dateFormatting.js'

export function OrderDetailsCustomerCard({ order, paymentMethodLabel }) {
  return (
    <div className="order-detail-pair" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
      <div style={{ border: '1px solid rgba(210, 121, 175, 0.2)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
        <h5 style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--color-primary)', fontWeight: 'bold' }}>بيانات العميل</h5>
        <p style={{ margin: '0 0 4px 0', fontWeight: 'bold', fontSize: '14px' }}>{order.client}</p>
        <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-on-surface-variant)', direction: 'ltr', textAlign: 'right' }}>{order.phone}</p>
      </div>
      <div style={{ border: '1px solid rgba(210, 121, 175, 0.2)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
        <h5 style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--color-primary)', fontWeight: 'bold' }}>تاريخ وحالة الدفع</h5>
        <p style={{ margin: '0 0 4px 0', fontSize: '13px' }}>التاريخ: <strong>{order.createdAt ? formatPreciseArabicDate(order.createdAt) : order.date}</strong></p>
        <p style={{ margin: 0, fontSize: '13px' }}>
          طريقة الدفع: <strong>{paymentMethodLabel}</strong>
        </p>
      </div>
    </div>
  )
}
