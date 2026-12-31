import { supabase } from '../../../lib/supabaseClient.js'
import { activeHomeProductRows } from './homeActiveProductRowsQuery.js'

let inFlightActiveProductRows = null
let inFlightHomeProductRows = null

/**
 * Loads active products on a narrow projection for the storefront.
 * Concurrent callers share one in-flight request (StrictMode-safe).
 * `{ compactForHome: true }` uses the two-step home projection.
 * @returns {Promise<import('../../../shared/types/database.js').ProductRow[]>}
 */
export async function activeProductRows(options = {}) {
    if (options?.compactForHome) {
        if (!inFlightHomeProductRows) {
            inFlightHomeProductRows = activeHomeProductRows().finally(() => {
                inFlightHomeProductRows = null
            })
        }
        return inFlightHomeProductRows
    }
    // De-duplicated: concurrent callers (StrictMode double-mount, priming +
    // page load) share one request instead of firing the same query twice.
    if (inFlightActiveProductRows) return inFlightActiveProductRows

    inFlightActiveProductRows = (async () => {
        const { data: activeProducts, error: listError } = await supabase
            .from('products')
            .select('id,slug,title,brand,category,description,price,original_price,quantity,tags,image_urls,created_at')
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
