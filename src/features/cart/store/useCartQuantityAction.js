import { useCallback } from 'react'
import { updateCartItemQuantity } from '../services/cartService.js'
import { STOCK_EXCEEDED_MESSAGE } from '../../../shared/ui/Toast.jsx'

/**
 * Quantity change for one line: clamps to stock, raises a repeated-error toast,
 * and removes the line when the quantity drops to zero.
 * @returns {(itemId: string, quantity: number) => Promise<void>}
 */
export function useCartQuantityAction({ cartItems, removeItem, setCartItems, setCartError, setCartErrorKey }) {
    return useCallback(async (itemId, quantity) => {
        const item = cartItems.find((entry) => entry.id === itemId)
        if (!item) return

        const maxStock = item.product?.quantity ?? 99
        let targetQuantity = quantity

        if (targetQuantity > maxStock) {
            setCartError(STOCK_EXCEEDED_MESSAGE)
            setCartErrorKey((n) => n + 1)
            targetQuantity = maxStock
        } else {
            setCartError('')
        }

        if (targetQuantity <= 0) {
            await removeItem(itemId)
            return
        }

        try {
            const updated = await updateCartItemQuantity(itemId, targetQuantity)
            setCartItems((prev) =>
                prev.map((item) => (item.id === itemId ? updated : item)),
            )
        } catch (err) {
            setCartError(err.message || 'تعذر تحديث كمية المنتج.')
        }
    }, [cartItems, removeItem, setCartItems, setCartError, setCartErrorKey])
}
