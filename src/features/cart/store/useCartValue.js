import { useMemo } from 'react'

/**
 * Builds the cart context value. The dependency list is kept explicit so the
 * value identity changes exactly when a consumer-visible field does.
 */
export function useCartValue(parts) {
    const {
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
    } = parts

    return useMemo(() => ({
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
    }), [cartItems, cartCount, selectedIds, selectedItems, isLoadingCart, cartError, cartErrorKey, finalShippingFee, shippingFee, freeShippingThreshold, freeShippingActive, addingProductId, addItem, removeItem, updateQuantity, toggleSelection, selectAll, clearSelection, clearAll])
}
