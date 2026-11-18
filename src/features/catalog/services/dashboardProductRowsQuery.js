import { supabase } from '../../../lib/supabaseClient.js'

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
