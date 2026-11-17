import { useState } from 'react'
import { productImageUrlFallback } from '../../../catalog/index.js'
import { OptimizedImage } from '../../../../shared/ui/OptimizedImage.jsx'

export function RestockModal({
  product,
  restockAmount,
  setRestockAmount,
  isUpdatingStock,
  stockError,
  onClose,
  onSaveStock,
}) {
  const currentQty = product ? Number(product.quantity || 0) : 0
  const [prevProduct, setPrevProduct] = useState(product)
  const [totalTargetQty, setTotalTargetQty] = useState(
    () => currentQty + Number(restockAmount || 0)
  )

  if (product !== prevProduct) {
    setPrevProduct(product)
    setTotalTargetQty(currentQty + Number(restockAmount || 0))
  }

  if (!product) return null

  const handleTotalQtyChange = (e) => {
    const val = parseInt(e.target.value, 10)
    if (isNaN(val)) {
      setTotalTargetQty('')
      return
    }
    setTotalTargetQty(val)
    const diff = val - currentQty
    setRestockAmount(Math.max(0, diff))
  }

  return (
    <>
      <div
        className={`product-drawer-overlay ${product ? 'show' : ''}`}
        onClick={onClose}
      ></div>
      <div
        className={`product-drawer-container ${product ? 'show' : ''}`}
        style={{ maxWidth: '490px' }}
      >
        <div className="drawer-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ margin: 0 }}>تحديث وتعديل كمية المخزون</h3>
            <p style={{ margin: '4px 0 0 0', fontSize: '11px', color: 'var(--color-outline)' }}>تعديل الكمية المباشرة أو الإضافة السريعة</p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="drawer-body" style={{ direction: 'rtl' }}>
          {/* Product Header Card */}
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '24px', backgroundColor: 'var(--color-surface-container-low)', padding: '16px', borderRadius: 'var(--radius-lg)' }}>
            <OptimizedImage
              src={product.imageUrl || productImageUrlFallback()}
              alt={product.title}
              width="64"
              height="80"
              widths={[64, 128]}
              sizes="64px"
              containerStyle={{ width: '64px', height: '80px', flexShrink: 0, borderRadius: 'var(--radius-md)' }}
              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
            />
            <div>
              <h4 className="font-headline-xs" style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, color: 'var(--color-primary)' }}>{product.title}</h4>
              <span className={`stock-status-badge ${product.statusClass}`} style={{ marginTop: '8px', display: 'inline-block' }}>{product.status}</span>
            </div>
          </div>

          <div className="drawer-detail-section" style={{ marginBottom: '24px' }}>
            <div className="drawer-detail-row">
              <span className="detail-label">المخزون الحالي بالمخزن</span>
              <span className="detail-val highlight-val" style={{ fontSize: '16px', fontWeight: 'bold' }}>{currentQty} قطعة</span>
            </div>
          </div>

          <h5 className="font-label-md text-on-surface" style={{ borderBottom: '1px solid rgba(210, 121, 175, 0.25)', paddingBottom: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: 'bold' }}>
            خيارات تعديل المخزون المباشر
          </h5>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '24px' }}>

            {/* Option 1: Direct Total Target Quantity */}
            <div style={{ backgroundColor: 'rgba(210, 121, 175, 0.08)', border: '1px solid rgba(210, 121, 175, 0.25)', borderRadius: '12px', padding: '14px' }}>
              <label style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--color-primary)', display: 'block', marginBottom: '8px' }}>
                ✏️ إجمالي كمية المخزون الجديدة المباشرة:
              </label>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input
                  type="number"
                  min="0"
                  placeholder="مثال: 50"
                  value={totalTargetQty}
                  onChange={handleTotalQtyChange}
                  style={{
                    flex: 1,
                    height: '42px',
                    border: '1px solid var(--color-outline)',
                    borderRadius: 'var(--radius-md)',
                    textAlign: 'center',
                    fontSize: '18px',
                    fontWeight: 'bold',
                    backgroundColor: 'var(--color-surface)',
                    color: 'var(--color-on-surface)'
                  }}
                />
                <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--color-on-surface-variant)' }}>قطعة في المخزن</span>
              </div>
            </div>

            {/* Option 2: Additive Step Amount */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)', textAlign: 'right' }}>
                ➕ أو إضافة كمية محددة فوق الحالي:
              </label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', direction: 'ltr' }}>
                <button
                  type="button"
                  onClick={() => {
                    const nextAmount = Math.max(0, Number(restockAmount || 0) - 1)
                    setRestockAmount(nextAmount)
                    setTotalTargetQty(currentQty + nextAmount)
                  }}
                  style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface)', fontSize: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  -
                </button>
                <input
                  type="number"
                  value={restockAmount}
                  onChange={(e) => {
                    const val = Math.max(0, parseInt(e.target.value, 10) || 0)
                    setRestockAmount(val)
                    setTotalTargetQty(currentQty + val)
                  }}
                  style={{ flex: 1, height: '40px', border: '1px solid var(--color-outline-variant)', borderRadius: 'var(--radius-md)', textAlign: 'center', fontSize: '16px', fontWeight: 'bold' }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const nextAmount = Number(restockAmount || 0) + 1
                    setRestockAmount(nextAmount)
                    setTotalTargetQty(currentQty + nextAmount)
                  }}
                  style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface)', fontSize: '18px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  +
                </button>
              </div>
            </div>

            {/* Quick Add Buttons */}
            <div>
              <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '8px', textAlign: 'right' }}>
                إضافة سريعة:
              </label>
              <div style={{ display: 'flex', gap: '8px', direction: 'rtl' }}>
                {[5, 10, 20, 50, 100].map(amt => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setRestockAmount(amt)
                      setTotalTargetQty(currentQty + amt)
                    }}
                    style={{
                      flex: 1,
                      padding: '8px 0',
                      border: restockAmount === amt ? '2px solid var(--color-primary)' : '1px solid var(--color-outline-variant)',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: restockAmount === amt ? 'var(--color-primary-container)' : 'var(--color-surface)',
                      color: restockAmount === amt ? 'var(--color-on-primary-container)' : 'var(--color-on-surface)',
                      cursor: 'pointer',
                      fontWeight: '700',
                      fontSize: '12px',
                      transition: 'all 0.2s'
                    }}
                  >
                    +{amt}
                  </button>
                ))}
              </div>
            </div>

            {/* Final Target Summary */}
            <div style={{ backgroundColor: 'var(--color-primary-container)', color: 'var(--color-on-primary-container)', padding: '14px 16px', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px', fontWeight: 'bold', direction: 'rtl' }}>
              <span>إجمالي الكمية النهائية بعد التعديل:</span>
              <span style={{ fontSize: '18px', color: 'var(--color-primary)' }}>{currentQty + Number(restockAmount || 0)} قطعة</span>
            </div>

            {stockError && (
              <div style={{ color: 'var(--color-error)', fontSize: '13px', textAlign: 'right' }}>
                {stockError}
              </div>
            )}
          </div>
        </div>

        <div className="drawer-footer" style={{ borderTop: '1px solid rgba(210, 121, 175, 0.25)' }}>
          <button className="cancel-btn" onClick={onClose} disabled={isUpdatingStock}>
            إلغاء
          </button>
          <button className="submit-btn" onClick={onSaveStock} disabled={isUpdatingStock}>
            {isUpdatingStock ? 'جاري التحديث...' : 'تأكيد وحفظ كمية المخزون'}
          </button>
        </div>
      </div>
    </>
  )
}

