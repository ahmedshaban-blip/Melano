import { useMemo } from 'react'

/**
 * Derived cart totals: selected lines, cart count and the effective shipping
 * fee (zero when nothing is selected, or when free shipping applies).
 */
export function useCartTotals({ cartItems, selectedIds, shippingFee, freeShippingThreshold, freeShippingActive }) {
    const selectedItems = useMemo(
        () => cartItems.filter((item) => selectedIds.has(item.id)),
        [cartItems, selectedIds],
    )

    const selectedSubtotal = useMemo(() => {
        return selectedItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
    }, [selectedItems])

    const finalShippingFee = useMemo(() => {
        // Nothing selected means nothing is being shipped. Without this guard
        // `selectedSubtotal` is 0, which fails the free-shipping test below and
        // fell straight through to the flat fee — an empty selection showed the
        // full shipping line next to a 0 EGP subtotal.
        if (selectedItems.length === 0) {
            return 0
        }
        if (freeShippingActive && selectedSubtotal >= freeShippingThreshold) {
            return 0
        }
        return shippingFee
    }, [freeShippingActive, selectedItems, selectedSubtotal, freeShippingThreshold, shippingFee])

    const cartCount = useMemo(
        () => cartItems.reduce((sum, item) => sum + Number(item?.quantity || 1), 0),
        [cartItems],
    )

    return { selectedItems, finalShippingFee, cartCount }
}
