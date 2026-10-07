import { useMemo } from 'react'

export function useCartMembership(cartItems) {
  return useMemo(
    () => new Set((cartItems || []).map((item) => item.product?.id ?? item.productId)),
    [cartItems],
  )
}
