/**
 * Revenue and units sold per product category, highest revenue first.
 *
 * @module services/analyticsCategorySales
 */

/**
 * @param {Array<object>} orderItems
 * @param {Map<string, object>} productsMap
 * @returns {Array<{ category: string, sales: number, quantity: number }>}
 */
export function buildCategorySales(orderItems, productsMap) {
    const categoryMap = new Map()

    orderItems.forEach(item => {
        const prod = productsMap.get(item.product_id)
        const category = prod?.category || 'غير مصنف'
        const revenue = Number(item.unit_price) * item.quantity

        if (categoryMap.has(category)) {
            const catObj = categoryMap.get(category)
            catObj.sales += revenue
            catObj.quantity += item.quantity
        } else {
            categoryMap.set(category, { category, sales: revenue, quantity: item.quantity })
        }
    })

    return [...categoryMap.values()].sort((a, b) => b.sales - a.sales)
}
