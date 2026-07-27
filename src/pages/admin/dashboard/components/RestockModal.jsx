export function RestockModal({
  product,
  restockAmount,
  setRestockAmount,
  isUpdatingStock,
  stockError,
  onClose,
  onSaveStock,
}) {
  if (!product) return null

  return (
    <>
      <div
        className={`product-drawer-overlay ${product ? 'show' : ''}`}
        onClick={onClose}
      ></div>
      <div
        className={`product-drawer-container ${product ? 'show' : ''}`}
        style={{ maxWidth: '480px' }}
      >
        <div className="drawer-header">
          <h3>تحديث المخزون</h3>
          <button className="close-btn" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="drawer-body">
          <div>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px', backgroundColor: 'var(--color-surface-container-low)', padding: '16px', borderRadius: 'var(--radius-lg)' }}>
              <img
                src={product.imageUrl}
                alt={product.title}
                style={{ width: '64px', height: '80px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
              />
              <div>
                <h4 className="font-headline-xs" style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, color: 'var(--color-primary)' }}>{product.title}</h4>
                <span className={`stock-status-badge ${product.statusClass}`} style={{ marginTop: '8px', display: 'inline-block' }}>{product.status}</span>
              </div>
            </div>

            <div className="drawer-detail-section" style={{ marginBottom: '24px' }}>
              <div className="drawer-detail-row">
                <span className="detail-label">المخزون الحالي</span>
                <span className="detail-val highlight-val">{product.quantity} قطعة</span>
              </div>
            </div>

            <h5 className="font-label-md text-on-surface" style={{ borderBottom: '1px solid rgba(208, 197, 175, 0.25)', paddingBottom: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: 'bold' }}>
              تعديل كمية المخزون
            </h5>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>الكمية المضافة للمخزون</label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', direction: 'ltr' }}>
                  <button
                    type="button"
                    onClick={() => setRestockAmount(prev => Math.max(1, prev - 1))}
                    style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface)', fontSize: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={restockAmount}
                    onChange={(e) => setRestockAmount(Math.max(1, parseInt(e.target.value) || 0))}
                    style={{ flex: 1, height: '40px', border: '1px solid var(--color-outline-variant)', borderRadius: 'var(--radius-md)', textAlign: 'center', fontSize: '16px', fontWeight: 'bold' }}
                  />
                  <button
                    type="button"
                    onClick={() => setRestockAmount(prev => prev + 1)}
                    style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface)', fontSize: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '8px', textAlign: 'right' }}>إضافة سريعة</label>
                <div style={{ display: 'flex', gap: '8px', direction: 'rtl' }}>
                  {[5, 10, 20, 50, 100].map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setRestockAmount(amt)}
                      style={{
                        flex: 1,
                        padding: '8px 0',
                        border: restockAmount === amt ? '2px solid var(--color-primary)' : '1px solid var(--color-outline-variant)',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: restockAmount === amt ? 'var(--color-primary-container)' : 'var(--color-surface)',
                        color: restockAmount === amt ? 'var(--color-on-primary-container)' : 'var(--color-on-surface)',
                        cursor: 'pointer',
                        fontWeight: '600',
                        fontSize: '12px',
                        transition: 'all 0.2s'
                      }}
                    >
                      +{amt}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ backgroundColor: 'var(--color-primary-container)', color: 'var(--color-on-primary-container)', padding: '12px 16px', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px', fontWeight: 'bold', direction: 'rtl' }}>
                <span>المخزون بعد الإضافة:</span>
                <span style={{ fontSize: '16px', color: 'var(--color-primary)' }}>{product.quantity + restockAmount} قطعة</span>
              </div>

              {stockError && (
                <div style={{ color: 'var(--color-error)', fontSize: '13px', textAlign: 'right' }}>
                  {stockError}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="drawer-footer" style={{ borderTop: '1px solid rgba(208, 197, 175, 0.25)' }}>
          <button className="cancel-btn" onClick={onClose} disabled={isUpdatingStock}>
            إلغاء
          </button>
          <button className="submit-btn" onClick={onSaveStock} disabled={isUpdatingStock}>
            {isUpdatingStock ? 'جاري التحديث...' : 'تأكيد تحديث المخزون'}
          </button>
        </div>
      </div>
    </>
  )
}
