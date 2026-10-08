import { useEffect, useState } from 'react'
import { getCustomerServiceWhatsApp } from '../../../shared/services/settingsService.js'
import { normalizeWhatsAppPhone } from '../../../shared/utils/whatsapp.js'
import { formatCurrency, productImageUrlFallback, handleProductImageError } from '../../catalog/index.js'
import {
  ORDER_STATUS,
  ORDER_STATUS_LABELS,
  isCancelledStatus,
  isCompletedStatus,
} from '../constants/orderStatus.js'
import { calculateOrderFinancials, fetchOrderFinancialSettings } from '../services/orderFinancialsService.js'

const TRACKING_STEPS = [
  { key: ORDER_STATUS.NEW, label: 'تم الاستلام', icon: 'receipt_long' },
  { key: ORDER_STATUS.PROCESSING, label: 'قيد التجهيز', icon: 'inventory_2' },
  { key: ORDER_STATUS.SHIPPED, label: 'مع المندوب', icon: 'local_shipping' },
  { key: ORDER_STATUS.DELIVERED, label: 'تم التوصيل', icon: 'verified' },
]

function getStepIndex(status) {
  switch (status) {
    case ORDER_STATUS.NEW:
      return 0
    case ORDER_STATUS.PROCESSING:
      return 1
    case ORDER_STATUS.SHIPPED:
      return 2
    case ORDER_STATUS.DELIVERED:
    case ORDER_STATUS.COMPLETED:
    case 'تم التوصيل':
      return 3
    default:
      return 0
  }
}

export function OrderTrackerModal({ order, onClose, onReorder }) {
  const [supportPhone, setSupportPhone] = useState(null)
  const [isReordering, setIsReordering] = useState(false)
  const [financialSettings, setFinancialSettings] = useState({ shippingFee: 50, codFee: 15 })

  const isCancelled = isCancelledStatus(order.status)
  const isCompleted = isCompletedStatus(order.status)
  const currentStepIndex = getStepIndex(order.status)
  const orderNumber = order.order_number || order.id?.slice(0, 8) || 'غير محدد'

  // Fetch Admin Customer Service Phone & Supabase Settings (cod_fee, shipping_fee)
  useEffect(() => {
    let isMounted = true
    getCustomerServiceWhatsApp()
      .then((val) => {
        if (isMounted) {
          setSupportPhone(normalizeWhatsAppPhone(val))
        }
      })
      .catch(() => {
        if (isMounted) {
          setSupportPhone(null)
        }
      })

    fetchOrderFinancialSettings().then((settings) => {
      if (isMounted) {
        setFinancialSettings(settings)
      }
    })

    return () => {
      isMounted = false
    }
  }, [])

  const financials = calculateOrderFinancials(order, financialSettings)
  const { subtotal, shippingFee, codFee, discount, grandTotal, isCashOnDelivery, paymentMethodLabel, items: financialItems } = financials

  const handleReorderClick = async () => {
    if (!onReorder || isReordering) return
    setIsReordering(true)
    try {
      await onReorder(order)
    } finally {
      setIsReordering(false)
    }
  }

  const whatsappMessage = encodeURIComponent(`السلام عليكم، أود الاستفسار عن طلبي رقم: #${orderNumber}`)

  return (
    <div className="order-details-modal" role="dialog" aria-modal="true" aria-labelledby="order-tracker-modal-title">
      <div className="order-details-modal__backdrop" onClick={onClose} />
      <section className="order-details-modal__panel" style={{ maxWidth: '640px' }}>
        <header className="order-details-modal__header">
          <div>
            <h2 id="order-tracker-modal-title">تتبع الطلب #{orderNumber}</h2>
            <span style={{ fontSize: 'var(--font-size-body-sm)', color: 'var(--color-on-surface-variant)' }}>
              {new Date(order.placed_at || order.created_at).toLocaleDateString('ar-EG', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </span>
          </div>
          <button className="order-details-modal__close" type="button" aria-label="إغلاق" onClick={onClose}>
            ×
          </button>
        </header>

        <div className="order-details-modal__body" dir="rtl">
          {/* Visual Order Status Tracker */}
          {isCancelled ? (
            <div
              style={{
                backgroundColor: 'rgba(186, 26, 26, 0.08)',
                color: '#ba1a1a',
                padding: '1rem',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '1.5rem',
                fontWeight: '600',
              }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: '1.5rem' }}>
                cancel
              </span>
              <span>هذا الطلب ملغي.</span>
            </div>
          ) : (
            <div className="order-tracker-stepper" style={{ marginBottom: '2rem', padding: '1rem 0' }}>
              <div
                style={{
                  display: 'flex',
                  justify: 'space-between',
                  alignItems: 'center',
                  position: 'relative',
                }}
              >
                {/* Background Connecting Line */}
                <div
                  style={{
                    position: 'absolute',
                    top: '20px',
                    right: '10%',
                    left: '10%',
                    height: '3px',
                    backgroundColor: 'var(--color-outline-variant)',
                    zIndex: 1,
                  }}
                />
                {/* Progress Bar Line */}
                <div
                  style={{
                    position: 'absolute',
                    top: '20px',
                    right: '10%',
                    width: `${(currentStepIndex / (TRACKING_STEPS.length - 1)) * 80}%`,
                    height: '3px',
                    backgroundColor: 'var(--color-primary)',
                    transition: 'width 0.4s ease',
                    zIndex: 2,
                  }}
                />

                {TRACKING_STEPS.map((step, idx) => {
                  const isReached = idx <= currentStepIndex
                  const isCurrent = idx === currentStepIndex
                  return (
                    <div
                      key={step.key}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '0.5rem',
                        zIndex: 3,
                        position: 'relative',
                        flex: 1,
                      }}
                    >
                      <div
                        style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: isReached ? 'var(--color-primary)' : 'var(--color-surface)',
                          border: isReached
                            ? '2px solid var(--color-primary)'
                            : '2px solid var(--color-outline-variant)',
                          color: isReached ? '#ffffff' : 'var(--color-on-surface-variant)',
                          boxShadow: isCurrent ? '0 0 0 4px rgba(115, 92, 0, 0.2)' : 'none',
                          transition: 'all 0.3s ease',
                        }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '1.25rem' }}>
                          {step.icon}
                        </span>
                      </div>
                      <span
                        style={{
                          fontSize: 'var(--font-size-body-sm)',
                          fontWeight: isCurrent ? '700' : isReached ? '600' : '400',
                          color: isReached ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)',
                          textAlign: 'center',
                        }}
                      >
                        {step.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Action Header: Re-order & WhatsApp Support */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '1.5rem',
              padding: '1rem',
              background: 'var(--color-surface-variant)',
              borderRadius: 'var(--radius-lg)',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <button
              type="button"
              className="button button--primary"
              onClick={handleReorderClick}
              disabled={isReordering || !order.order_items?.length}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.6rem 1.25rem',
                borderRadius: 'var(--radius-md)',
              }}
            >
              <span className="material-symbols-outlined">autorenew</span>
              <span>{isReordering ? 'جاري الإضافة...' : 'إعادة طلب الشحنة بنقرة واحدة'}</span>
            </button>

            {supportPhone && (
              <a
                href={`https://wa.me/${supportPhone}?text=${whatsappMessage}`}
                target="_blank"
                rel="noopener noreferrer"
                className="button button--outline"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.6rem 1rem',
                  color: '#25D366',
                  borderColor: '#25D366',
                  borderRadius: 'var(--radius-md)',
                  textDecoration: 'none',
                  fontWeight: '600',
                }}
              >
                <img src="/whatsapp.png" alt="واتساب" style={{ width: '20px', height: '20px' }} />
                <span>تحتاج مساعدة؟ تواصل معنا</span>
              </a>
            )}
          </div>

          {/* Shipping Address & Status info */}
          <div className="order-details-info-grid" style={{ marginBottom: '1.5rem' }}>
            <div className="order-info-block">
              <span>حالة الطلب</span>
              <p>
                <span
                  className={`order-status-badge ${
                    isCompleted
                      ? 'order-status-badge--success'
                      : isCancelled
                      ? 'order-status-badge--danger'
                      : 'order-status-badge--pending'
                  }`}
                >
                  {ORDER_STATUS_LABELS[order.status] || order.status}
                </span>
              </p>
            </div>
            <div className="order-info-block order-info-block--wide">
              <span>عنوان الشحن</span>
              <p style={{ whiteSpace: 'pre-line' }}>{order.shipping_address || 'غير محدد'}</p>
            </div>
          </div>

          {/* Products List */}
          <h3 className="order-details-subtitle">محتويات الشحنة</h3>
          <div className="order-details-items" style={{ marginBottom: '1.5rem' }}>
            {financialItems && financialItems.length > 0 ? (
              financialItems.map((item, idx) => (
                <article key={item.id || idx} className="order-details-item">
                  <img src={item.imageUrl || productImageUrlFallback()} onError={handleProductImageError} alt={item.name} />
                  <div className="order-details-item__info">
                    <h4>{item.name}</h4>
                    <p>
                      الكمية: {item.quantity} × {formatCurrency(item.unitPrice)}
                    </p>
                  </div>
                  <div className="order-details-item__total">
                    {formatCurrency(item.lineTotal)}
                  </div>
                </article>
              ))
            ) : (
              <p style={{ color: 'var(--color-on-surface-variant)', fontSize: 'var(--font-size-body-md)' }}>
                لا توجد تفاصيل منتجات لهذا الطلب.
              </p>
            )}
          </div>

          {/* Financial Summary */}
          <div className="payment-summary" style={{ background: 'var(--color-surface-variant)', padding: '1.25rem', borderRadius: 'var(--radius-lg)' }}>
            <h4 style={{ fontSize: 'var(--font-size-title-sm)', marginBottom: '0.75rem', fontWeight: '700', color: 'var(--color-on-surface)' }}>
              التفاصيل المالية
            </h4>
            <dl className="payment-totals">
              <div style={{ paddingBottom: '0.5rem', borderBottom: '1px solid var(--color-outline-variant)' }}>
                <dt style={{ fontWeight: '600', color: 'var(--color-on-surface)' }}>طريقة الدفع</dt>
                <dd style={{ fontWeight: '700', color: isCashOnDelivery ? 'var(--color-primary)' : '#065f46' }}>
                  {paymentMethodLabel}
                </dd>
              </div>
              <div>
                <dt>المجموع الفرعي</dt>
                <dd>{formatCurrency(subtotal)}</dd>
              </div>
              <div>
                <dt>الشحن</dt>
                <dd style={shippingFee === 0 ? { color: '#065f46', fontWeight: 'bold' } : {}}>
                  {shippingFee === 0 ? 'مجاني' : formatCurrency(shippingFee)}
                </dd>
              </div>
              {(isCashOnDelivery || codFee > 0) && (
                <div>
                  <dt>رسوم الدفع عند الاستلام</dt>
                  <dd>{formatCurrency(codFee > 0 ? codFee : 15)}</dd>
                </div>
              )}
              {discount > 0 && (
                <div>
                  <dt style={{ color: '#065f46' }}>خصم العروض</dt>
                  <dd style={{ color: '#065f46' }}>-{formatCurrency(discount)}</dd>
                </div>
              )}
              <div className="payment-totals__grand">
                <dt>الإجمالي</dt>
                <dd>{formatCurrency(grandTotal)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </div>
  )
}
