/**
 * Revenue share per brand, highest revenue first. Palette index follows
 * insertion order, so brand colours stay stable between renders.
 *
 * @module services/analyticsBrandSales
 */

const BRAND_COLORS = ['#d279af', '#7c5d6e', '#415ba4', '#b04b86', '#dfc8d7', '#E7B7D5']

/**
 * @param {Array<object>} orderItems
 * @param {Map<string, object>} productsMap
 * @returns {Array<{ brand: string, sales: number, quantity: number, percentage: number, color: string }>}
 */
export function buildBrandSales(orderItems, productsMap) {
    const brandMap = new Map()

    orderItems.forEach(item => {
        const prod = productsMap.get(item.product_id)
        const brand = prod?.brand || 'غير محدد'
        const revenue = Number(item.unit_price) * item.quantity

        if (brandMap.has(brand)) {
            const brandObj = brandMap.get(brand)
            brandObj.sales += revenue
            brandObj.quantity += item.quantity
        } else {
            brandMap.set(brand, { brand, sales: revenue, quantity: item.quantity })
        }
    })

    const totalBrandSales = [...brandMap.values()].reduce((sum, b) => sum + b.sales, 0)

    return [...brandMap.values()]
        .map((b, idx) => ({
            brand: b.brand,
            sales: b.sales,
            quantity: b.quantity,
            percentage: totalBrandSales > 0 ? (b.sales / totalBrandSales) * 100 : 0,
            color: BRAND_COLORS[idx % BRAND_COLORS.length]
        }))
        .sort((a, b) => b.sales - a.sales)
}
