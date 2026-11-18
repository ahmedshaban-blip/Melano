/**
 * Builds the account page's re-order handler: adds every line item from the
 * selected order back into the cart, then routes to the cart when at least one
 * item was added.
 */
export function useOrderReorder({ addItem, navigate, setSelectedOrder }) {
    return async (orderToReorder) => {
        if (!orderToReorder?.order_items?.length) return
        let addedCount = 0
        for (const item of orderToReorder.order_items) {
            const pId = item.product_id || item.productId
            if (pId) {
                try {
                    await addItem({ id: pId }, item.quantity || 1)
                    addedCount++
                } catch (err) {
                    console.error('Failed to add item to cart during re-order:', err)
                }
            }
        }
        if (addedCount > 0) {
            setSelectedOrder(null)
            navigate('/cart')
        }
    }
}
