import { useMemo } from 'react'
import { useCart } from '../../context/CartContext.jsx'

export function computeCheckoutTotals({
  activeItems = [],
  paymentMethod = 'cash',
  codFee = 0,
  baseShippingFee = 0,
  freeShippingThreshold = 0,
  freeShippingActive = false,
} = {}) {
  const subtotal = activeItems.reduce(
    (sum, item) => sum + Number(item.product?.price || 0) * Number(item.quantity || 0),
    0,
  )
  const shippingFee =
    freeShippingActive && subtotal >= Number(freeShippingThreshold || 0)
      ? 0
      : Number(baseShippingFee || 0)
  const resolvedCodFee = paymentMethod === 'cash' ? Number(codFee || 0) : 0
  const total = subtotal + shippingFee + resolvedCodFee

  return {
    subtotal,
    shippingFee,
    codFee: resolvedCodFee,
    discount: 0,
    total,
    grandTotal: total,
    freeShippingThreshold: Number(freeShippingThreshold || 0),
  }
}

export function useCheckoutTotals({ activeItems = [], paymentMethod = 'cash', codFee = 0 } = {}) {
  const { freeShippingThreshold, freeShippingActive, baseShippingFee } = useCart()

  return useMemo(
    () =>
      computeCheckoutTotals({
        activeItems,
        paymentMethod,
        codFee,
        baseShippingFee,
        freeShippingThreshold,
        freeShippingActive,
      }),
    [activeItems, paymentMethod, codFee, baseShippingFee, freeShippingThreshold, freeShippingActive],
  )
}
