import { useState } from 'react'
import {
  QuickDiscountFormActions,
  QuickDiscountHeader,
  QuickDiscountModeFields,
  QuickDiscountModeTabs,
  QuickDiscountPricePreview,
} from './quick-discount/index.js'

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
        <QuickDiscountHeader
          productTitle={product.title}
          isSaving={isSaving}
          onClose={onClose}
        />

        {/* Tab Selector */}
        <QuickDiscountModeTabs mode={mode} onSelectMode={setMode} />

        {/* Live Preview Card */}
        <QuickDiscountPricePreview
          finalSellingPrice={finalSellingPrice}
          finalOriginalPrice={finalOriginalPrice}
          hasDiscount={hasDiscount}
          savingsAmount={savingsAmount}
          discountPercent={calculatedDiscountBadge}
        />

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <QuickDiscountModeFields
            mode={mode}
            originalPriceInput={originalPriceInput}
            setOriginalPriceInput={setOriginalPriceInput}
            percent={percent}
            setPercent={setPercent}
            sellingPriceInput={sellingPriceInput}
            setSellingPriceInput={setSellingPriceInput}
          />

          <QuickDiscountFormActions isSaving={isSaving} onCancel={onClose} />
        </form>
      </div>
    </div>
  )
}