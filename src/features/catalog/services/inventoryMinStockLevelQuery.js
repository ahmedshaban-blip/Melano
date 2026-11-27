import { supabase } from '../../../lib/supabaseClient.js'
import { DEFAULT_MIN_STOCK, parseMinStockLevel } from './productMappingPrimitives.js'

/**
 * Reads the store-wide `settings.min_stock_level` threshold.
 *
 * Any product with its own `min_stock_level` overrides this value; products
 * without one inherit it. Missing row / read error falls back silently to
 * `DEFAULT_MIN_STOCK` so callers never crash.
 * @returns {Promise<number>}
 */
export async function fetchInventoryMinStockLevel() {
    try {
        const { data, error } = await supabase
            .from('settings')
            .select('value')
            .eq('key', 'min_stock_level')
            .maybeSingle()

        if (error) {
            return DEFAULT_MIN_STOCK
        }

        return parseMinStockLevel(data?.value, DEFAULT_MIN_STOCK)
    } catch {
        return DEFAULT_MIN_STOCK
    }
}
