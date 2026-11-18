import { useState } from 'react'

/** Owns the quick-discount form state, derived prices, and submit validation. */
export function useQuickDiscountForm({ product, onSave }) {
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

  const basePrice = Number(originalPriceInput) || Number(product?.originalPrice) || Number(product?.priceRaw) || 0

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

  return {
    mode,
    setMode,
    percent,
    setPercent,
    originalPriceInput,
    setOriginalPriceInput,
    sellingPriceInput,
    setSellingPriceInput,
    finalSellingPrice,
    finalOriginalPrice,
    hasDiscount,
    savingsAmount,
    calculatedDiscountBadge,
    handleSubmit,
  }
}
