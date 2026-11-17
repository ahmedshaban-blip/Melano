import { useState } from 'react'

export function BulkDiscountModal({
  isOpen,
  onClose,
  targetCount,
  onApplyDiscount,
  onClearDiscounts,
  isProcessing,
}) {
  const [percent, setPercent] = useState(10)
  const presets = [5, 10, 15, 20, 25, 50]

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (percent <= 0 || percent > 99) {
      alert('يرجى إدخال نسبة مئوية صحيحة بين 1 و 99')
      return
    }
    onApplyDiscount(Number(percent))
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
    }}>
      <div style={{
        backgroundColor: 'var(--color-surface-container-lowest, #ffffff)',
        borderRadius: '16px', border: '1px solid rgba(210, 121, 175, 0.3)',
        width: '100%', maxWidth: '480px', padding: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
        display: 'flex', flexDirection: 'column', gap: '20px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)', fontSize: '24px' }}>percent</span>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>تطبيق تخفيض موحد</h3>
          </div>
          <button onClick={onClose} disabled={isProcessing} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div style={{
          backgroundColor: 'var(--color-surface-container-low, #fffbfc)',
          padding: '12px 16px', borderRadius: '8px', fontSize: '13px',
          border: '1px solid rgba(210, 121, 175, 0.2)'
        }}>
          المنتجات المستهدفة حالياً: <strong style={{ color: 'var(--color-primary)' }}>{targetCount} منتج</strong> (وفقاً للفلترة والبحث الحاليين).
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>نسبة التخفيض (%)</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="number"
                min="1"
                max="99"
                value={percent}
                onChange={(e) => setPercent(e.target.value)}
                placeholder="10"
                required
                style={{
                  flex: 1, padding: '10px 14px', borderRadius: '8px',
                  border: '1px solid var(--color-outline-variant)', background: 'var(--color-surface-container-lowest)',
                  fontSize: '16px', fontWeight: 'bold', textAlign: 'center'
                }}
              />
              <span style={{ display: 'flex', alignItems: 'center', fontSize: '16px', fontWeight: 'bold' }}>%</span>
            </div>
          </div>

          <div>
            <span style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: 'var(--color-on-surface-variant)', marginBottom: '6px' }}>خيارات سريعة:</span>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {presets.map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPercent(p)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '6px',
                    border: '1px solid var(--color-outline-variant)',
                    backgroundColor: percent === p ? 'var(--color-primary-container)' : 'transparent',
                    color: percent === p ? 'var(--color-on-primary-container)' : 'var(--color-on-surface)',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: percent === p ? 'bold' : 'normal'
                  }}
                >
                  {p}%
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
            <button
              type="submit"
              disabled={isProcessing || targetCount === 0}
              className="action-btn active"
              style={{
                padding: '12px', borderRadius: '8px', border: 'none', cursor: 'pointer',
                fontWeight: 'bold', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
              }}
            >
              <span className="material-symbols-outlined text-[18px]">done_all</span>
              {isProcessing ? 'جاري تطبيق الخصم...' : `تطبيق خصم ${percent}% على المنتجات`}
            </button>

            <button
              type="button"
              disabled={isProcessing || targetCount === 0}
              onClick={onClearDiscounts}
              style={{
                padding: '10px', borderRadius: '8px', border: '1px solid var(--color-outline-variant)',
                backgroundColor: 'transparent', color: 'var(--color-error)', cursor: 'pointer',
                fontWeight: '600', fontSize: '13px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
              }}
            >
              <span className="material-symbols-outlined text-[18px]">restart_alt</span>
              إلغاء الخصومات عن المنتجات المعروضة
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
