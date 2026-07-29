import { useEffect, useState } from 'react'
import { formatCurrency } from '../../../../services/productService.js'
import { orderStatusLabels } from '../../../../services/orderService.js'
import { formatPreciseArabicDate } from '../constants.jsx'
import { calculateOrderFinancials, fetchOrderFinancialSettings } from '../../../../services/orderFinancialsService.js'

export function AdminOrderDetailsModal({
  order,
  isLoading,
  error,
  isUpdatingStatus,
  onClose,
  onStatusChange,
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

  if (!order && !isLoading && !error) return null

  const financials = calculateOrderFinancials(order, financialSettings)
  const { subtotal, shippingFee, codFee, discount, grandTotal, isCashOnDelivery } = financials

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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Status and Action Row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--color-surface-container-low)', padding: '16px', borderRadius: 'var(--radius-lg)', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <span style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)', display: 'block' }}>حالة الطلب الحالية</span>
                  <span className={`status-badge status-${order.status}`} style={{ marginTop: '4px', display: 'inline-block' }}>
                    {orderStatusLabels[order.status] || order.status}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <label style={{ fontSize: '12px', fontWeight: 'bold' }}>تحديث الحالة:</label>
                  <select
                    value={order.status}
                    disabled={isUpdatingStatus}
                    onChange={(e) => onStatusChange(order.id, e.target.value)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--color-outline-variant)',
                      backgroundColor: 'var(--color-surface)',
                      color: 'var(--color-on-surface)',
                      fontWeight: 'bold',
                      fontSize: '13px',
                      cursor: 'pointer'
                    }}
                  >
                    {Object.entries(orderStatusLabels).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Customer and Contact Details */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ border: '1px solid rgba(208, 197, 175, 0.2)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                  <h5 style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--color-primary)', fontWeight: 'bold' }}>بيانات العميل</h5>
                  <p style={{ margin: '0 0 4px 0', fontWeight: 'bold', fontSize: '14px' }}>{order.customerName}</p>
                  <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-on-surface-variant)', direction: 'ltr', textAlign: 'right' }}>{order.customerPhone}</p>
                </div>
                <div style={{ border: '1px solid rgba(208, 197, 175, 0.2)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                  <h5 style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--color-primary)', fontWeight: 'bold' }}>تاريخ وحالة الدفع</h5>
                  <p style={{ margin: '0 0 4px 0', fontSize: '13px' }}>التاريخ: <strong>{formatPreciseArabicDate(order.created_at || order.createdAt)}</strong></p>
                  <p style={{ margin: 0, fontSize: '13px' }}>
                    طريقة الدفع: <strong>{order.paymentMethod === 'cash' ? 'الدفع عند الاستلام (COD)' : 'محفظة إلكترونية / InstaPay'}</strong>
                  </p>
                </div>
              </div>

              {/* Shipping Address */}
              <div style={{ border: '1px solid rgba(208, 197, 175, 0.2)', padding: '16px', borderRadius: 'var(--radius-md)' }}>
                <h5 style={{ margin: '0 0 8px 0', fontSize: '13px', color: 'var(--color-primary)', fontWeight: 'bold' }}>عنوان الشحن والتسليم</h5>
                <p style={{ margin: 0, fontSize: '13px', lineHeight: '1.6' }}>{order.shippingAddress || 'غير محدد'}</p>
                {order.notes && (
                  <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: 'var(--color-on-surface-variant)', background: 'var(--color-surface-container-low)', padding: '8px 12px', borderRadius: '6px' }}>
                    <strong>ملاحظات العميل:</strong> {order.notes}
                  </p>
                )}
              </div>

              {/* Order Items Table */}
              <div>
                <h5 style={{ margin: '0 0 12px 0', fontSize: '14px', fontWeight: 'bold' }}>عناصر الطلب ({order.items ? order.items.length : 0})</h5>
                <div style={{ border: '1px solid rgba(208, 197, 175, 0.2)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ backgroundColor: 'var(--color-surface-container-low)', textAlign: 'right' }}>
                        <th style={{ padding: '10px 12px' }}>المنتج</th>
                        <th style={{ padding: '10px 12px', textAlign: 'center' }}>الكمية</th>
                        <th style={{ padding: '10px 12px', textAlign: 'left' }}>السعر</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items && order.items.map((item, idx) => (
                        <tr key={idx} style={{ borderBottom: '1px solid rgba(208, 197, 175, 0.1)' }}>
                          <td style={{ padding: '10px 12px', fontWeight: 'bold' }}>{item.product_title || item.title || 'منتج'}</td>
                          <td style={{ padding: '10px 12px', textAlign: 'center' }}>{item.quantity}</td>
                          <td style={{ padding: '10px 12px', textAlign: 'left' }}>{formatCurrency(Number(item.unit_price || item.price || 0) * item.quantity)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Price Breakdown */}
              <div style={{ backgroundColor: 'var(--color-surface-container-low)', padding: '16px', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <h5 style={{ margin: '0 0 4px 0', fontSize: '13px', fontWeight: 'bold', color: 'var(--color-on-surface)' }}>التفاصيل المالية</h5>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
                  <span>المجموع الفرعي</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
                  <span>الشحن</span>
                  <span style={shippingFee === 0 ? { color: '#065f46', fontWeight: '600' } : { color: 'inherit' }}>
                    {shippingFee > 0 ? formatCurrency(shippingFee) : 'مجاني'}
                  </span>
                </div>
                {(isCashOnDelivery || codFee > 0) && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>
                    <span>رسوم الدفع عند الاستلام</span>
                    <span>{formatCurrency(codFee > 0 ? codFee : 15)}</span>
                  </div>
                )}
                {discount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: '#065f46' }}>
                    <span>خصم العروض</span>
                    <span>-{formatCurrency(discount)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', fontWeight: '800', borderTop: '2px dashed var(--color-outline-variant)', paddingTop: '8px', marginTop: '4px', color: 'var(--color-primary)' }}>
                  <span>الإجمالي</span>
                  <span>{formatCurrency(grandTotal > 0 ? grandTotal : Number(order.totalAmount || 0))}</span>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div className="drawer-footer" style={{ borderTop: '1px solid rgba(208, 197, 175, 0.25)', padding: '16px 24px', display: 'flex', justifyContent: 'flex-end', gap: '12px', backgroundColor: 'var(--color-surface-container-low)' }}>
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
