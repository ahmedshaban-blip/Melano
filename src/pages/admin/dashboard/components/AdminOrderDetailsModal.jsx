import { formatCurrency } from '../../../../services/productService.js'
import { orderStatusLabels } from '../../../../services/orderService.js'
import { formatPreciseArabicDate } from '../constants.jsx'

export function AdminOrderDetailsModal({
  order,
  isLoading,
  error,
  isUpdatingStatus,
  onClose,
  onStatusChange,
}) {
  if (!order && !isLoading && !error) return null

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
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span>إجمالي المنتجات:</span>
                  <span>{formatCurrency(order.items ? order.items.reduce((sum, item) => sum + Number(item.unit_price || item.price || 0) * item.quantity, 0) : order.totalAmount)}</span>
                </div>
                {order.resolvedShippingFee > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span>مصاريف الشحن:</span>
                    <span>{formatCurrency(order.resolvedShippingFee)}</span>
                  </div>
                )}
                {order.resolvedCodFee > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                    <span>رسوم الدفع عند الاستلام:</span>
                    <span>{formatCurrency(order.resolvedCodFee)}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', fontWeight: 'bold', borderTop: '1px solid rgba(208, 197, 175, 0.3)', paddingTop: '8px', color: 'var(--color-primary)' }}>
                  <span>المبلغ الإجمالي المستحق:</span>
                  <span>{formatCurrency(order.totalAmount)}</span>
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
