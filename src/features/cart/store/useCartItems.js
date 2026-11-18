import { useEffect, useState } from 'react'
import { fetchCartItems } from '../services/cartService.js'

/**
 * Cart line state plus the session-driven loader. Honours the persisted
 * `selected` flag instead of re-selecting every line on load.
 * @param {{ isLoadingSession: boolean, user: object | null }} args
 */
export function useCartItems({ isLoadingSession, user }) {
    const [cartItems, setCartItems] = useState([])
    const [selectedIds, setSelectedIds] = useState(() => new Set())
    const [isLoadingCart, setIsLoadingCart] = useState(false)
    const [cartError, setCartError] = useState('')
    // Ticks on every error raised, so a REPEATED identical error (tapping `+` at
    // the ceiling more than once) still re-shows the toast instead of being
    // swallowed as an unchanged value.
    const [cartErrorKey, setCartErrorKey] = useState(0)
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
                // Honour the persisted `selected` flag. Selecting every line
                // unconditionally re-selected lines the shopper had unchecked
                // and then mis-priced shipping for them on the next load.
                setSelectedIds(new Set(items.filter((item) => item.selected).map((item) => item.id)))
            })
            .catch((err) => {
                if (isMounted) setCartError(err.message || 'تعذر تحميل حقيبة التسوق.')
            })
            .finally(() => {
                if (isMounted) setIsLoadingCart(false)
            })

        return () => {
            isMounted = false
        }
    }, [isLoadingSession, user])

    return {
        cartItems,
        setCartItems,
        selectedIds,
        setSelectedIds,
        isLoadingCart,
        cartError,
        setCartError,
        cartErrorKey,
        setCartErrorKey,
        addingProductId,
        setAddingProductId,
    }
}
