import { supabase } from '../../../lib/supabaseClient.js'

/**
 * Loads a single product row by id.
 * @param {string} productId
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow>}
 */
export async function productRow(productId) {
    const { data: product, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single()

    if (productError) {
        throw productError
    }

    return product
}

/**
 * Loads all product rows, newest first (admin inventory).
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow[]>}
 */
export async function productRows() {
    const { data: productList, error: listError } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })

    if (listError) {
        throw listError
    }

    return productList
}

let inFlightActiveProductRows = null

/**
 * Loads active products on a narrow projection for the storefront.
 * Concurrent callers share one in-flight request (StrictMode-safe).
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow[]>}
 */
export async function activeProductRows() {
    // De-duplicated: concurrent callers (StrictMode double-mount, priming +
    // page load) share one request instead of firing the same query twice.
    if (inFlightActiveProductRows) return inFlightActiveProductRows

    inFlightActiveProductRows = (async () => {
        const { data: activeProducts, error: listError } = await supabase
            .from('products')
            .select('id,title,brand,category,description,price,original_price,quantity,tags,image_urls,created_at')
            .eq('status', 'نشط')
            .order('created_at', { ascending: false })

        if (listError) {
            throw listError
        }

        return activeProducts
    })()

    try {
        return await inFlightActiveProductRows
    } finally {
        inFlightActiveProductRows = null
    }
}

/**
 * Loads the 3 lowest-stock active products for the dashboard spotlight.
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow[]>}
 */
export async function dashboardProductRows() {
    const { data: spotlightProducts, error: listError } = await supabase
        .from('products')
        .select('*')
        .eq('status', 'نشط')
        .order('quantity', { ascending: true })
        .order('created_at', { ascending: false })
        .limit(3)

    if (listError) {
        throw listError
    }

    return spotlightProducts
}
