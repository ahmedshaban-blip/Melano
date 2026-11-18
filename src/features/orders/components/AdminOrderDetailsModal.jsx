import { calculateOrderFinancials } from '../services/orderFinancialsService.js'
import { useOrderFinancialSettings } from '../hooks/useOrderFinancialSettings.js'
import { OrderDetailsContent } from './admin-order-details/OrderDetailsContent.jsx'

export function AdminOrderDetailsModal({
  order,
  isLoading,
  error,
  isUpdatingStatus,
  onClose,
  onStatusChange,
}) {
  const financialSettings = useOrderFinancialSettings()

  if (!order && !isLoading && !error) return null

  const financials = calculateOrderFinancials(order, financialSettings)
  const { subtotal, shippingFee, codFee, discount, grandTotal, isCashOnDelivery, paymentMethodLabel } = financials

  return (
    <>
      <div
        className={`product-drawer-overlay ${(order || isLoading || error) ? 'show' : ''}`}
        onClick={onClose}
      ></div>
      <div
        className={`product-drawer-container ${(order || isLoading || error) ? 'show' : ''}`}
        style={{ maxWidth: '640px' }}
      >
        <div className="drawer-header">
          <h3>تفاصيل الطلب {order ? `#${order.id.substring(0, 8)}` : ''}</h3>
          <button
            className="close-btn"
            onClick={onClose}
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="drawer-body" style={{ direction: 'rtl' }}>
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '40px 0' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '36px', color: 'var(--color-primary)', animation: 'spin 1s linear infinite' }}>
                sync
              </span>
              <p style={{ marginTop: '12px', color: 'var(--color-on-surface-variant)' }}>جاري تحميل بيانات الطلب...</p>
            </div>
          ) : error ? (
            <div style={{ color: 'var(--color-error)', padding: '24px', textAlign: 'center' }}>
              {error}
            </div>
          ) : order ? (
            <OrderDetailsContent
              order={order}
              isUpdatingStatus={isUpdatingStatus}
              onStatusChange={onStatusChange}
              subtotal={subtotal}
              shippingFee={shippingFee}
              codFee={codFee}
              discount={discount}
              grandTotal={grandTotal}
              isCashOnDelivery={isCashOnDelivery}
              paymentMethodLabel={paymentMethodLabel}
            />
          ) : null}
        </div>

        <div className="drawer-footer" style={{ borderTop: '1px solid rgba(210, 121, 175, 0.25)', padding: '16px 24px', display: 'flex', justifyContent: 'flex-end', gap: '12px', backgroundColor: 'var(--color-surface-container-low)' }}>
          <button
            className="submit-btn"
            onClick={onClose}
            style={{ minWidth: '100px' }}
          >
            إغلاق
          </button>
        </div>
      </div>
    </>
  )
}
