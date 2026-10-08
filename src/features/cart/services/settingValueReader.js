/**
 * Shared low-level reader for a single `settings` row.
 *
 * Some cart/checkout settings are read one key at a time straight from
 * Supabase, while the batched accessors go through `settingsService` (cached
 * 5 minutes). This module owns the single-key shape so both access paths stay
 * consistent. Row shapes are documented in `src/types/database.d.ts`.
 *
 * @module services/settingValueReader
 */
import { supabase } from '../../../lib/supabaseClient.js'

/**
 * Reads one setting value without caching.
 * @param {string} key Settings key.
 * @returns {Promise<string|undefined>} Raw stored value, or `undefined` when
 * the row is missing.
 * @throws {Error} When the query fails.
 */
export async function readSettingValue(key) {
    const { data, error } = await supabase
        .from('settings')
        .select('value')
        .eq('key', key)
        .maybeSingle()

    if (error) {
        throw error
    }

    return data?.value
}