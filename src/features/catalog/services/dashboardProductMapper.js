import { formatCurrency, imageUrlFromProduct, productStatus } from './productMappingPrimitives.js'

/**
 * Maps a product row to the admin dashboard spotlight view model.
 * @param {import('../../../shared/types/database.js').ProductRow} productRow
 */
export function dashboardProductFromRow(productRow) {
    const status = productStatus(productRow)

    return {
        id: productRow.id,
        title: productRow.title,
        price: formatCurrency(Number(productRow.price)),
        status,
        statusClass: status === 'مخزون منخفض' ? 'status-low' : 'status-available',
        actionText: status === 'مخزون منخفض' ? 'إعادة طلب المخزون' : 'مستويات المخزون',
        imageUrl: imageUrlFromProduct(productRow),
        quantity: productRow.quantity ?? 0,
    }
}
