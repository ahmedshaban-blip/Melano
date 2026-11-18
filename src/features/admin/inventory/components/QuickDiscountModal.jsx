import {
  QuickDiscountFormActions,
  QuickDiscountHeader,
  QuickDiscountModeFields,
  QuickDiscountModeTabs,
  QuickDiscountPricePreview,
} from './quick-discount/index.js'
import { useQuickDiscountForm } from './quick-discount/useQuickDiscountForm.js'

export function QuickDiscountModal({
  isOpen,
  onClose,
  product,
  onSave,
  isSaving,
}) {
  const form = useQuickDiscountForm({ product, onSave })

  if (!isOpen || !product) return null

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1100,
      backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
      animation: 'fadeIn 0.2s ease-out'
    }}>
      <div style={{
        backgroundColor: 'var(--color-surface-container-lowest, #ffffff)',
        borderRadius: '20px', border: '1px solid rgba(210, 121, 175, 0.35)',
        width: '100%', maxWidth: '500px', padding: '24px', boxShadow: '0 25px 50px rgba(0,0,0,0.2)',
        display: 'flex', flexDirection: 'column', gap: '20px'
      }}>
        {/* Header */}
        <QuickDiscountHeader
          productTitle={product.title}
          isSaving={isSaving}
          onClose={onClose}
        />

        {/* Tab Selector */}
        <QuickDiscountModeTabs mode={form.mode} onSelectMode={form.setMode} />

        {/* Live Preview Card */}
        <QuickDiscountPricePreview
          finalSellingPrice={form.finalSellingPrice}
          finalOriginalPrice={form.finalOriginalPrice}
          hasDiscount={form.hasDiscount}
          savingsAmount={form.savingsAmount}
          discountPercent={form.calculatedDiscountBadge}
        />

        <form onSubmit={form.handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <QuickDiscountModeFields
            mode={form.mode}
            originalPriceInput={form.originalPriceInput}
            setOriginalPriceInput={form.setOriginalPriceInput}
            percent={form.percent}
            setPercent={form.setPercent}
            sellingPriceInput={form.sellingPriceInput}
            setSellingPriceInput={form.setSellingPriceInput}
          />

          <QuickDiscountFormActions isSaving={isSaving} onCancel={onClose} />
        </form>
      </div>
    </div>
  )
}
