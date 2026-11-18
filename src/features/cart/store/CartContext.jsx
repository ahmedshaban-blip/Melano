import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useAuthSession } from '../../auth/hooks/index.js'
import {
    addCartItem,
    clearCart,
    fetchCartItems,
    fetchStorefrontSettings,
    removeCartItem,
    setCartItemSelection,
    updateCartItemQuantity,
} from '../services/cartService.js'
import { STOCK_EXCEEDED_MESSAGE } from '../../../shared/ui/Toast.jsx'

const CartContext = createContext(null)

export function CartProvider({ children }) {
    const { isLoadingSession, user } = useAuthSession()
    const [cartItems, setCartItems] = useState([])
    const [selectedIds, setSelectedIds] = useState(() => new Set())
    const [isLoadingCart, setIsLoadingCart] = useState(false)
    const [cartError, setCartError] = useState('')
    // Ticks on every error raised, so a REPEATED identical error (tapping `+` at
    // the ceiling more than once) still re-shows the toast instead of being
    // swallowed as an unchanged value.
    const [cartErrorKey, setCartErrorKey] = useState(0)
    const [shippingFee, setShippingFee] = useState(0)
    const [freeShippingThreshold, setFreeShippingThreshold] = useState(250)
    const [freeShippingActive, setFreeShippingActive] = useState(true)
    const [addingProductId, setAddingProductId] = useState(null)

    useEffect(() => {
        if (isLoadingSession) return
        if (!user) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setCartItems([])
            setSelectedIds(new Set())
            return
        }

        let isMounted = true
        setIsLoadingCart(true)
        setCartError('')

        fetchCartItems(user.id)
            .then((items) => {
                if (!isMounted) return
                setCartItems(items)
                // Honour the persisted `selected` flag. This used to select every
                // line unconditionally, which meant a shopper who unchecked lines
                // (writing `selected: false` through `setCartItemSelection`) got
                // them all silently re-selected on the next load — and the cart
                // would then price shipping for lines they had deselected.
                setSelectedIds(new Set(items.filter((item) => item.selected).map((item) => item.id)))
            })
            .catch((err) => {
                if (isMounted) {
                    setCartError(err.message || 'تعذر تحميل حقيبة التسوق.')
                }
            })
            .finally(() => {
                if (isMounted) {
                    setIsLoadingCart(false)
                }
            })

        return () => {
            isMounted = false
        }
    }, [isLoadingSession, user])

    useEffect(() => {
        let isMounted = true

        fetchStorefrontSettings()
            .then(({ shippingFee: fee, freeShippingThreshold: threshold, freeShippingActive: active }) => {
                if (!isMounted) return
                setShippingFee(fee)
                setFreeShippingThreshold(threshold)
                setFreeShippingActive(active)
            })
            .catch(() => {
                if (!isMounted) return
                setShippingFee(0)
                setFreeShippingThreshold(250)
                setFreeShippingActive(true)
            })

        return () => {
            isMounted = false
        }
    }, [])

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
    }, [user])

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
    }, [])

    const updateQuantity = useCallback(async (itemId, quantity) => {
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
    }, [cartItems, removeItem])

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
    }, [cartItems, selectedIds])

    const selectAll = useCallback(async () => {
        setSelectedIds(new Set(cartItems.map((item) => item.id)))
        try {
            await Promise.all(cartItems.map((item) => setCartItemSelection(item.id, true)))
        } catch (err) {
            setCartError(err.message || 'تعذر تحديد جميع المنتجات.')
        }
    }, [cartItems])

    const clearSelection = useCallback(async () => {
        setSelectedIds(new Set())
        try {
            await Promise.all(cartItems.map((item) => setCartItemSelection(item.id, false)))
        } catch (err) {
            setCartError(err.message || 'تعذر إلغاء تحديد المنتجات.')
        }
    }, [cartItems])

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
    }, [user])

    const selectedItems = useMemo(
        () => cartItems.filter((item) => selectedIds.has(item.id)),
        [cartItems, selectedIds],
    )

    const selectedSubtotal = useMemo(() => {
        return selectedItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
    }, [selectedItems])

    const finalShippingFee = useMemo(() => {
        // Nothing selected means nothing is being shipped. Without this guard
        // `selectedSubtotal` is 0, which fails the free-shipping test above and
        // fell straight through to the flat fee — so an empty selection showed
        // the full 35 EGP shipping line (and a 35 EGP order total) next to a
        // 0 EGP subtotal.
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

    const value = useMemo(() => ({
        cartItems,
        cartCount,
        selectedIds,
        selectedItems,
        isLoadingCart,
        cartError,
        cartErrorKey,
        shippingFee: finalShippingFee,
        baseShippingFee: shippingFee,
        freeShippingThreshold,
        freeShippingActive,
        addingProductId,
        addItem,
        removeItem,
        updateQuantity,
        toggleSelection,
        selectAll,
        clearSelection,
        clearAll,
    }), [
        cartItems,
        cartCount,
        selectedIds,
        selectedItems,
        isLoadingCart,
        cartError,
        cartErrorKey,
        finalShippingFee,
        shippingFee,
        freeShippingThreshold,
        freeShippingActive,
        addingProductId,
        addItem,
        removeItem,
        updateQuantity,
        toggleSelection,
        selectAll,
        clearSelection,
        clearAll,
    ])

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
    const context = useContext(CartContext)
    if (!context) {
        throw new Error('useCart must be used within a CartProvider')
    }
    return context
}
