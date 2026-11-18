import { useAuthSession } from '../../auth/hooks/index.js'
import { useCartItems } from './useCartItems.js'
import { useCartSettings } from './useCartSettings.js'
import { useCartLineActions } from './useCartLineActions.js'
import { useCartQuantityAction } from './useCartQuantityAction.js'
import { useCartSelectionActions } from './useCartSelectionActions.js'
import { useCartTotals } from './useCartTotals.js'
import { useCartValue } from './useCartValue.js'

/**
 * Assembles the cart context value from focused state/action hooks.
 */
export function useCartController() {
    const { isLoadingSession, user } = useAuthSession()
    const items = useCartItems({ isLoadingSession, user })
    const settings = useCartSettings()
    const { addItem, removeItem } = useCartLineActions({
        user,
        setCartItems: items.setCartItems,
        setSelectedIds: items.setSelectedIds,
        setCartError: items.setCartError,
        setAddingProductId: items.setAddingProductId,
    })
    const updateQuantity = useCartQuantityAction({
        cartItems: items.cartItems,
        removeItem,
        setCartItems: items.setCartItems,
        setCartError: items.setCartError,
        setCartErrorKey: items.setCartErrorKey,
    })
    const { toggleSelection, selectAll, clearSelection, clearAll } = useCartSelectionActions({
        user,
        cartItems: items.cartItems,
        selectedIds: items.selectedIds,
        setCartItems: items.setCartItems,
        setSelectedIds: items.setSelectedIds,
        setCartError: items.setCartError,
    })
    const totals = useCartTotals({
        cartItems: items.cartItems,
        selectedIds: items.selectedIds,
        shippingFee: settings.shippingFee,
        freeShippingThreshold: settings.freeShippingThreshold,
        freeShippingActive: settings.freeShippingActive,
    })

    return useCartValue({
        cartItems: items.cartItems,
        cartCount: totals.cartCount,
        selectedIds: items.selectedIds,
        selectedItems: totals.selectedItems,
        isLoadingCart: items.isLoadingCart,
        cartError: items.cartError,
        cartErrorKey: items.cartErrorKey,
        finalShippingFee: totals.finalShippingFee,
        shippingFee: settings.shippingFee,
        freeShippingThreshold: settings.freeShippingThreshold,
        freeShippingActive: settings.freeShippingActive,
        addingProductId: items.addingProductId,
        addItem,
        removeItem,
        updateQuantity,
        toggleSelection,
        selectAll,
        clearSelection,
        clearAll,
    })
}
