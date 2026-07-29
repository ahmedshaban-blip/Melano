import { useEffect, useState } from 'react'
import { getCustomerServiceWhatsApp } from '../../services/settingsService.js'
import { normalizeWhatsAppPhone } from '../../utils/whatsapp.js'
import { formatCurrency } from '../../services/productService.js'
import { orderStatusLabels } from '../../services/orderService.js'

const TRACKING_STEPS = [
  { key: 'new', label: 'تم الاستلام', icon: 'receipt_long' },
  { key: 'processing', label: 'قيد التجهيز', icon: 'inventory_2' },
  { key: 'shipped', label: 'مع المندوب', icon: 'local_shipping' },
  { key: 'delivered', label: 'تم التوصيل', icon: 'verified' },
]

function getStepIndex(status) {
  switch (status) {
    case 'new':
      return 0
    case 'processing':
      return 1
    case 'shipped':
      return 2
    case 'delivered':
    case 'completed':
    case 'تم التوصيل':
      return 3
    default:
      return 0
  }
}

export function OrderTrackerModal({ order, onClose, onReorder }) {
  const [supportPhone, setSupportPhone] = useState(null)
  const [isReordering, setIsReordering] = useState(false)

  const isCancelled = order.status === 'cancelled' || order.status === 'ملغي'
  const isCompleted = order.status === 'delivered' || order.status === 'completed' || order.status === 'تم التوصيل'
  const currentStepIndex = getStepIndex(order.status)
  const orderNumber = order.order_number || order.id?.slice(0, 8) || 'غير محدد'

  // Fetch Admin Customer Service Phone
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
    return () => {
      isMounted = false
    }
  }, [])

  const subtotal = order.order_items
    ? order.order_items.reduce((sum, item) => sum + Number(item.unit_price) * item.quantity, 0)
    : Number(order.total_amount)

  const shippingFee = Number(order.total_amount) - subtotal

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
                <img src="/whatsapp.png" alt="" style={{ width: '20px', height: '20px' }} />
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
                  {orderStatusLabels[order.status] || order.status}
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
            {order.order_items && order.order_items.length > 0 ? (
              order.order_items.map((item) => (
                <article key={item.id} className="order-details-item">
                  <img src={item.image_url || 'https://placehold.co/100x120?text=Melano'} alt={item.product_name} />
                  <div className="order-details-item__info">
                    <h4>{item.product_name}</h4>
                    <p>
                      الكمية: {item.quantity} × {formatCurrency(Number(item.unit_price))}
                    </p>
                  </div>
                  <div className="order-details-item__total">
                    {formatCurrency(Number(item.unit_price) * item.quantity)}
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
          <div className="order-details-summary">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-1)' }}>
              <span>المجموع الفرعي</span>
              <span>{formatCurrency(subtotal > 0 ? subtotal : Number(order.total_amount))}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-1)' }}>
              <span>الشحن</span>
              <span>{formatCurrency(shippingFee > 0 ? shippingFee : 0)}</span>
            </div>
            <div
              className="order-details-summary__grand"
              style={{
                display: 'flex',
                justify: 'space-between',
                borderTop: '1px solid var(--color-outline-variant)',
                paddingTop: 'var(--space-2)',
                marginTop: 'var(--space-1)',
                fontWeight: '700',
              }}
            >
              <span>الإجمالي</span>
              <span>{formatCurrency(Number(order.total_amount))}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
