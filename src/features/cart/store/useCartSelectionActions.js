import { useCallback } from 'react'
import { clearCart, setCartItemSelection } from '../services/cartService.js'

/**
 * Selection and reset mutations: toggle one line, select/clear all, empty cart.
 */
export function useCartSelectionActions({ user, cartItems, selectedIds, setCartItems, setSelectedIds, setCartError }) {
    const toggleSelection = useCallback(async (itemId) => {
        const item = cartItems.find((entry) => entry.id === itemId)
        if (!item) return

        const nextSelected = !selectedIds.has(itemId)
        setSelectedIds((prev) => {
            const next = new Set(prev)
            if (nextSelected) {
                next.add(itemId)
            } else {
                next.delete(itemId)
            }
            return next
        })

        try {
            await setCartItemSelection(itemId, nextSelected)
        } catch (err) {
            setCartError(err.message || 'تعذر تحديث حالة التحديد.')
        }
    }, [cartItems, selectedIds, setSelectedIds, setCartError])

    const selectAll = useCallback(async () => {
        setSelectedIds(new Set(cartItems.map((item) => item.id)))
        try {
            await Promise.all(cartItems.map((item) => setCartItemSelection(item.id, true)))
        } catch (err) {
            setCartError(err.message || 'تعذر تحديد جميع المنتجات.')
        }
    }, [cartItems, setSelectedIds, setCartError])

    const clearSelection = useCallback(async () => {
        setSelectedIds(new Set())
        try {
            await Promise.all(cartItems.map((item) => setCartItemSelection(item.id, false)))
        } catch (err) {
            setCartError(err.message || 'تعذر إلغاء تحديد المنتجات.')
        }
    }, [cartItems, setSelectedIds, setCartError])

    const clearAll = useCallback(async () => {
        if (!user) return
        setCartError('')
        try {
            await clearCart(user.id)
            setCartItems([])
            setSelectedIds(new Set())
        } catch (err) {
            setCartError(err.message || 'تعذر تفريغ حقيبة التسوق.')
        }
    }, [user, setCartItems, setSelectedIds, setCartError])

    return { toggleSelection, selectAll, clearSelection, clearAll }
}
