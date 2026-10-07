import { useState } from 'react'

export function QuickDiscountModal({
  isOpen,
  onClose,
  product,
  onSave,
  isSaving,
}) {
  const [mode, setMode] = useState('percent') // 'percent' | 'direct'
  const [percent, setPercent] = useState(15)

  // Direct prices state — resynced from props during render (React-approved
  // "adjust state during render" pattern instead of set-state-in-effect),
  // so switching products always starts from the new product's prices.
  const [prevProduct, setPrevProduct] = useState(product)
  const [originalPriceInput, setOriginalPriceInput] = useState(() =>
    product ? String(product.originalPrice || product.priceRaw || 0) : ''
  )
  const [sellingPriceInput, setSellingPriceInput] = useState(() =>
    product ? String(product.priceRaw || 0) : ''
  )
  if (product !== prevProduct) {
    setPrevProduct(product)
    setOriginalPriceInput(product ? String(product.originalPrice || product.priceRaw || 0) : '')
    setSellingPriceInput(product ? String(product.priceRaw || 0) : '')
  }

  if (!isOpen || !product) return null

  const basePrice = Number(originalPriceInput) || Number(product.originalPrice) || Number(product.priceRaw) || 0

  // Calculated values for Percent Mode
  const calculatedPercentSellingPrice = Math.max(1, Math.round(basePrice * (1 - (Number(percent) || 0) / 100)))

  // Current values depending on active tab
  const finalOriginalPrice = Number(originalPriceInput) > 0 ? Number(originalPriceInput) : basePrice
  const finalSellingPrice = mode === 'percent'
    ? calculatedPercentSellingPrice
    : (Number(sellingPriceInput) || 0)

  const hasDiscount = finalOriginalPrice > finalSellingPrice
  const savingsAmount = hasDiscount ? (finalOriginalPrice - finalSellingPrice) : 0
  const calculatedDiscountBadge = hasDiscount && finalOriginalPrice > 0
    ? Math.round(((finalOriginalPrice - finalSellingPrice) / finalOriginalPrice) * 100)
    : 0

  const handleSubmit = (e) => {
    e.preventDefault()

    if (finalSellingPrice <= 0) {
      alert('يرجى إدخال سعر بيع صحيح أكبر من 0.')
      return
    }

    if (mode === 'percent' && (percent <= 0 || percent > 99)) {
      alert('يرجى إدخال نسبة خصم بين 1 و 99.')
      return
    }

    const saveOriginal = hasDiscount ? finalOriginalPrice : null
    onSave(product.id, finalSellingPrice, saveOriginal)
  }

  const presets = [5, 10, 15, 20, 25, 30, 50]

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1100,
      backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
      animation: 'fadeIn 0.2s ease-out'
    }}>
      <div style={{
        backgroundColor: 'var(--color-surface-container-lowest, #ffffff)',
        borderRadius: '20px', border: '1px solid rgba(208, 197, 175, 0.35)',
        width: '100%', maxWidth: '500px', padding: '24px', boxShadow: '0 25px 50px rgba(0,0,0,0.2)',
        display: 'flex', flexDirection: 'column', gap: '20px'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '42px', height: '42px', borderRadius: '10px',
              backgroundColor: 'var(--color-primary-container)',
              color: 'var(--color-on-primary-container)',
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>sell</span>
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>خصم سريع / تعديل السعر</h3>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>{product.title}</p>
            </div>
          </div>
          <button onClick={onClose} disabled={isSaving} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-outline)' }}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Tab Selector */}
        <div style={{
          display: 'flex', backgroundColor: 'var(--color-surface-container-low, #f7f5f0)',
          padding: '4px', borderRadius: '12px', gap: '4px', border: '1px solid rgba(208, 197, 175, 0.2)'
        }}>
          <button
            type="button"
            onClick={() => setMode('percent')}
            style={{
              flex: 1, padding: '8px 12px', borderRadius: '8px', border: 'none',
              backgroundColor: mode === 'percent' ? '#ffffff' : 'transparent',
              color: mode === 'percent' ? 'var(--color-primary)' : 'var(--color-on-surface-variant)',
              fontWeight: mode === 'percent' ? 'bold' : '500',
              fontSize: '13px', cursor: 'pointer', boxShadow: mode === 'percent' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>percent</span>
            نسبة مئوية (%)
          </button>
          <button
            type="button"
            onClick={() => setMode('direct')}
            style={{
              flex: 1, padding: '8px 12px', borderRadius: '8px', border: 'none',
              backgroundColor: mode === 'direct' ? '#ffffff' : 'transparent',
              color: mode === 'direct' ? 'var(--color-primary)' : 'var(--color-on-surface-variant)',
              fontWeight: mode === 'direct' ? 'bold' : '500',
              fontSize: '13px', cursor: 'pointer', boxShadow: mode === 'direct' ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>payments</span>
            سعر مباشر (ج.م)
          </button>
        </div>

        {/* Live Preview Card */}
        <div style={{
          backgroundColor: 'var(--color-surface-container-low, #f9f8f4)',
          border: '1px solid rgba(208, 197, 175, 0.3)', borderRadius: '12px', padding: '14px 18px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center'
        }}>
          <div>
            <span style={{ display: 'block', fontSize: '11px', color: 'var(--color-on-surface-variant)', marginBottom: '2px' }}>معاينة السعر النهائي للمنتج:</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <span style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                {finalSellingPrice} ج.م
              </span>
              {hasDiscount && (
                <span style={{ fontSize: '13px', color: 'var(--color-outline)', textDecoration: 'line-through' }}>
                  {finalOriginalPrice} ج.م
                </span>
              )}
            </div>
          </div>

          {hasDiscount ? (
            <div style={{ textAlign: 'left' }}>
              <span style={{
                backgroundColor: 'var(--color-primary-container)', color: 'var(--color-on-primary-container)',
                padding: '4px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold'
              }}>
                خصم {calculatedDiscountBadge}%
              </span>
              <span style={{ display: 'block', fontSize: '11px', color: '#047857', marginTop: '4px', fontWeight: '500' }}>
                توفير {savingsAmount} ج.م
              </span>
            </div>
          ) : (
            <span style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>بدون خصم (السعر الأساسي)</span>
          )}
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {mode === 'percent' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                  السعر الأساسي الأصلي (ج.م)
                </label>
                <input
                  type="number"
                  min="1"
                  value={originalPriceInput}
                  onChange={(e) => setOriginalPriceInput(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: '8px',
                    border: '1px solid var(--color-outline-variant)', fontSize: '14px',
                    backgroundColor: 'var(--color-surface-container-lowest)'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                  نسبة الخصم المراد تطبيقها (%)
                </label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    value={percent}
                    onChange={(e) => setPercent(e.target.value)}
                    required
                    style={{
                      flex: 1, padding: '10px 14px', borderRadius: '8px',
                      border: '1px solid var(--color-outline-variant)', fontSize: '16px',
                      fontWeight: 'bold', textAlign: 'center',
                      backgroundColor: 'var(--color-surface-container-lowest)'
                    }}
                  />
                  <span style={{ fontSize: '16px', fontWeight: 'bold' }}>%</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {presets.map(p => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPercent(p)}
                    style={{
                      padding: '5px 10px', borderRadius: '6px',
                      border: '1px solid var(--color-outline-variant)',
                      backgroundColor: percent === p ? 'var(--color-primary-container)' : 'transparent',
                      color: percent === p ? 'var(--color-on-primary-container)' : 'var(--color-on-surface)',
                      cursor: 'pointer', fontSize: '12px', fontWeight: percent === p ? 'bold' : 'normal'
                    }}
                  >
                    {p}%
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                  السعر الأصلي قبل الخصم (ج.م)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="أدخل السعر قبل الخصم..."
                  value={originalPriceInput}
                  onChange={(e) => setOriginalPriceInput(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: '8px',
                    border: '1px solid var(--color-outline-variant)', fontSize: '15px',
                    backgroundColor: 'var(--color-surface-container-lowest)'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '6px' }}>
                  سعر البيع النهائي بعد الخصم (ج.م) *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  placeholder="أدخل السعر الحالي..."
                  value={sellingPriceInput}
                  onChange={(e) => setSellingPriceInput(e.target.value)}
                  style={{
                    width: '100%', padding: '10px 14px', borderRadius: '8px',
                    border: '1px solid var(--color-primary)', fontSize: '16px', fontWeight: 'bold',
                    backgroundColor: 'var(--color-surface-container-lowest)'
                  }}
                />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <button
              type="submit"
              disabled={isSaving}
              className="action-btn active"
              style={{
                flex: 1, padding: '12px', borderRadius: '10px', border: 'none',
                cursor: isSaving ? 'wait' : 'pointer', fontWeight: 'bold', fontSize: '14px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                backgroundColor: 'var(--color-primary)', color: '#ffffff'
              }}
            >
              {isSaving ? (
                <>
                  <span className="material-symbols-outlined spin" style={{ fontSize: '18px' }}>sync</span>
                  جاري الحفظ...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>check</span>
                  حفظ التعديلات
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              style={{
                padding: '12px 18px', borderRadius: '10px', border: '1px solid var(--color-outline-variant)',
                backgroundColor: 'transparent', color: 'var(--color-on-surface-variant)',
                cursor: 'pointer', fontWeight: '600', fontSize: '14px'
              }}
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
