import { useCallback } from 'react'
import { addCartItem, removeCartItem } from '../services/cartService.js'

/**
 * Line-level cart mutations: add (merging with an existing line) and remove.
 */
export function useCartLineActions({ user, setCartItems, setSelectedIds, setCartError, setAddingProductId }) {
    const addItem = useCallback(async (product, quantity = 1) => {
        if (!user) {
            setCartError('يرجى تسجيل الدخول لإضافة منتجات إلى حقيبة التسوق.')
            return
        }

        setCartError('')
        setAddingProductId(product.id)
        try {
            const newItem = await addCartItem({ userId: user.id, productId: product.id, quantity })
            setCartItems((prev) => {
                const exists = prev.some((item) => item.productId === product.id)
                if (exists) {
                    return prev.map((item) => item.productId === product.id ? newItem : item)
                }
                return [newItem, ...prev]
            })
            setSelectedIds((prev) => new Set(prev).add(newItem.id))
        } catch (err) {
            setCartError(err.message || 'تعذر إضافة المنتج إلى حقيبة التسوق.')
            throw err
        } finally {
            setAddingProductId(null)
        }
    }, [user, setCartItems, setSelectedIds, setCartError, setAddingProductId])

    const removeItem = useCallback(async (itemId) => {
        setCartError('')
        try {
            await removeCartItem(itemId)
        } catch (err) {
            setCartError(err.message || 'تعذر حذف المنتج من حقيبة التسوق.')
        }

        setCartItems((prev) => prev.filter((item) => item.id !== itemId))
        setSelectedIds((prev) => {
            const next = new Set(prev)
            next.delete(itemId)
            return next
        })
    }, [setCartItems, setSelectedIds, setCartError])

    return { addItem, removeItem }
}
