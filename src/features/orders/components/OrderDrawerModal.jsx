import { useEffect, useState } from 'react'
import { orderStatusLabels } from '../services/orderService.js'
import { getWhatsAppUrl } from '../../../shared/utils/whatsappTemplates.js'
import { formatCurrency, productImageUrlFallback } from '../../catalog/index.js'
import { calculateOrderFinancials, fetchOrderFinancialSettings } from '../services/orderFinancialsService.js'
import { OptimizedImage } from '../../../shared/ui/OptimizedImage.jsx'

function statusBadgeClass(status) {
  if (status === 'delivered') return 'badge-available'
  if (status === 'shipped') return 'badge-low-stock'
  return 'badge-out-of-stock'
}

export function OrderDrawerModal({
  isDrawerOpen,
  setIsDrawerOpen,
  selectedOrder,
}) {
  const [financialSettings, setFinancialSettings] = useState({ shippingFee: 50, codFee: 15 })

  useEffect(() => {
    let isMounted = true
    fetchOrderFinancialSettings().then((settings) => {
      if (isMounted) {
        setFinancialSettings(settings)
      }
    })
    return () => {
      isMounted = false
    }
  }, [])

  if (!selectedOrder) return null

  const financials = calculateOrderFinancials(selectedOrder, financialSettings)
  const { subtotal, shippingFee, codFee, discount, grandTotal, isCashOnDelivery, paymentMethodLabel } = financials

  const handleCopyDetails = () => {
    const parts = selectedOrder.address.split('|').map(p => p.trim())
    const hasParts = parts.length >= 3
    const displayPhone = hasParts ? parts[1] : (selectedOrder.phone || 'غير مسجل')
    const displayAddress = hasParts ? parts[2] : selectedOrder.address

    const itemsText = selectedOrder.items
      .map((item) => `- ${item.name} (العدد: ${item.quantity})`)
      .join('\n')

    const textToCopy = `طلب رقم: #${selectedOrder.id}
العميل: ${selectedOrder.client}
الهاتف: ${displayPhone}
العنوان: ${displayAddress}
المنتجات:
${itemsText}
المجموع الفرعي: ${selectedOrder.subtotal}
الشحن: ${selectedOrder.shippingFee}
الإجمالي: ${selectedOrder.total}`

    navigator.clipboard.writeText(textToCopy)
      .then(() => alert('تم نسخ تفاصيل الطلب بنجاح!'))
      .catch((err) => console.error('Failed to copy details: ', err))
  }

  const parts = selectedOrder.address.split('|').map(p => p.trim())
  const hasParts = parts.length >= 3
  const phoneNumber = hasParts ? parts[1] : (selectedOrder.phone || '')

  const statusLabel = orderStatusLabels[selectedOrder.status] || selectedOrder.status
  const whatsappUrl = getWhatsAppUrl({
    phone: phoneNumber,
    customerName: selectedOrder.client,
    orderId: selectedOrder.id,
    status: statusLabel,
  })

  return (
    <>
      <div className={`product-drawer-overlay ${isDrawerOpen ? 'show' : ''}`} onClick={() => setIsDrawerOpen(false)}></div>
      <div className={`product-drawer-container ${isDrawerOpen ? 'show' : ''}`} style={{ maxWidth: '480px' }}>
        <div className="drawer-header">
          <h3>تفاصيل الطلب</h3>
          <button className="close-btn" onClick={() => setIsDrawerOpen(false)}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="drawer-body">
          <div className="drawer-detail-section">
            <div className="drawer-detail-row">
              <span className="detail-label">رقم الطلب</span>
              <span className="detail-val highlight-val">#{selectedOrder.id}</span>
            </div>
            <div className="drawer-detail-row">
              <span className="detail-label">تاريخ الطلب</span>
              <span className="detail-val" dir="ltr">{selectedOrder.date}</span>
            </div>
            <div className="drawer-detail-row">
              <span className="detail-label">الحالة</span>
              <span className={`status-badge-pill ${statusBadgeClass(selectedOrder.status)}`} style={{ fontSize: '10px' }}>
                {orderStatusLabels[selectedOrder.status]}
              </span>
            </div>
          </div>

          <h5 className="font-label-md text-on-surface" style={{ borderBottom: '1px solid rgba(210, 121, 175, 0.25)', paddingBottom: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: 'bold' }}>
            المنتجات المشتراة
          </h5>
          <div className="drawer-items-list">
            {selectedOrder.items.map((orderItem) => (
              <div className="drawer-item-card" key={`${selectedOrder.rowId}-${orderItem.name}`}>
                <div className="item-img-frame">
                  <OptimizedImage src={orderItem.imageUrl || productImageUrlFallback()} alt={orderItem.name} width="80" height="96" widths={[80, 160]} sizes="80px" />
                </div>
                <div className="item-details">
                  <div>
                    <p className="item-name">{orderItem.name}</p>
                    <p className="item-meta">{orderItem.meta}</p>
                  </div>
                  <p className="item-price">{orderItem.price}</p>
                </div>
              </div>
            ))}
          </div>

          <h5 className="font-label-md text-on-surface" style={{ borderBottom: '1px solid rgba(210, 121, 175, 0.25)', paddingBottom: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: 'bold' }}>
            معلومات الشحن
          </h5>
          <div className="drawer-address-block" style={{ marginBottom: '24px' }}>
            <p className="address-name">{hasParts ? parts[0] : selectedOrder.client}</p>
            <p style={{ margin: '4px 0' }}>{hasParts ? parts[2] : selectedOrder.address}</p>
            <p style={{ margin: '4px 0' }} dir="ltr">{hasParts ? parts[1] : (selectedOrder.phone || 'غير مسجل')}</p>
          </div>

          <div className="drawer-totals-block" style={{ background: 'var(--color-surface-variant)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
            <h5 className="font-label-md text-on-surface" style={{ marginBottom: '10px', fontSize: '14px', fontWeight: 'bold' }}>
              التفاصيل المالية
            </h5>
            <div className="totals-row" style={{ paddingBottom: '6px', borderBottom: '1px solid var(--color-outline-variant)', marginBottom: '6px' }}>
              <span style={{ fontWeight: 'bold' }}>طريقة الدفع</span>
              <span style={{ fontWeight: 'bold', color: isCashOnDelivery ? 'var(--color-primary)' : 'var(--color-success, #1e7e34)' }}>{paymentMethodLabel}</span>
            </div>
            <div className="totals-row">
              <span>المجموع الفرعي</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            <div className="totals-row">
              <span>الشحن</span>
              <span style={shippingFee > 0 ? { color: 'inherit' } : { color: 'var(--color-success, #1e7e34)', fontWeight: '600' }}>
                {shippingFee > 0 ? formatCurrency(shippingFee) : 'مجاني'}
              </span>
            </div>
            {(isCashOnDelivery || codFee > 0) && (
              <div className="totals-row">
                <span>رسوم الدفع عند الاستلام</span>
                <span>{formatCurrency(codFee)}</span>
              </div>
            )}
            {discount > 0 && (
              <div className="totals-row" style={{ color: 'var(--color-success, #1e7e34)' }}>
                <span>خصم العروض</span>
                <span>-{formatCurrency(discount)}</span>
              </div>
            )}
            <div className="totals-row grand-total" style={{ borderTop: '2px dashed var(--color-outline-variant)', paddingTop: '8px', marginTop: '8px' }}>
              <span>الإجمالي</span>
              <span className="total-val" style={{ color: 'var(--color-primary)', fontWeight: '800' }}>{formatCurrency(grandTotal > 0 ? grandTotal : Number(selectedOrder.totalRaw || 0))}</span>
            </div>
          </div>
        </div>

        <div className="drawer-footer" style={{ borderTop: '1px solid rgba(210, 121, 175, 0.25)' }}>
          <div className="footer-actions-row">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cancel-btn whatsapp-btn"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>chat</span>
              مراسلة واتساب
            </a>
            <button
              className="cancel-btn copy-btn"
              onClick={handleCopyDetails}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>content_copy</span>
              نسخ التفاصيل
            </button>
          </div>
          <button className="submit-btn close-btn" onClick={() => setIsDrawerOpen(false)}>
            إغلاق
          </button>
        </div>
      </div>
    </>
  )
}
