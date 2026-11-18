import { useState } from 'react'
import { BulkDiscountHeader } from './bulk-discount/BulkDiscountHeader.jsx'
import { BulkDiscountPercentInput } from './bulk-discount/BulkDiscountPercentInput.jsx'
import { BulkDiscountPresets } from './bulk-discount/BulkDiscountPresets.jsx'
import { BulkDiscountActions } from './bulk-discount/BulkDiscountActions.jsx'

export function BulkDiscountModal({
  isOpen,
  onClose,
  targetCount,
  onApplyDiscount,
  onClearDiscounts,
  isProcessing,
}) {
  const [percent, setPercent] = useState(10)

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
        <BulkDiscountHeader onClose={onClose} isProcessing={isProcessing} />

        <div style={{
          backgroundColor: 'var(--color-surface-container-low, #fffbfc)',
          padding: '12px 16px', borderRadius: '8px', fontSize: '13px',
          border: '1px solid rgba(210, 121, 175, 0.2)'
        }}>
          المنتجات المستهدفة حالياً: <strong style={{ color: 'var(--color-primary)' }}>{targetCount} منتج</strong> (وفقاً للفلترة والبحث الحاليين).
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <BulkDiscountPercentInput percent={percent} setPercent={setPercent} />

          <BulkDiscountPresets percent={percent} setPercent={setPercent} />

          <BulkDiscountActions
            isProcessing={isProcessing}
            targetCount={targetCount}
            percent={percent}
            onClearDiscounts={onClearDiscounts}
          />
        </form>
      </div>
    </div>
  )
}
