/**
 * Maps a product row to the admin product-form initial values.
 * @param {import('../../../shared/types/database.js').ProductRow} productRow
 */
export function productFormFromRow(productRow) {
    return {
        title: productRow.title || '',
        category: productRow.category || 'العناية بالبشرة',
        brand: productRow.brand || 'Milano Heritage',
        description: productRow.description || '',
        price: productRow.price ? String(productRow.price) : '',
        originalPrice: productRow.original_price ? String(productRow.original_price) : '',
        quantity: String(productRow.quantity ?? 0),
        // Empty means "inherit settings.min_stock_level"; only an explicit
        // per-product value is shown, so saving without typing keeps null.
        minStockLevel: productRow.min_stock_level == null ? '' : String(productRow.min_stock_level),
        collection: productRow.collection || 'مجموعة الصيف',
        status: productRow.status || 'نشط',
    }
}
