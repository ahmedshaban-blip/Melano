import { supabase } from '../../../lib/supabaseClient.js'
import { normalizeArabic } from '../../catalog/index.js'
import { searchSessionId } from './searchSession.js'
import { buildSearchInsights } from './searchInsightsUtils.js'

export async function recordSearchEvent({ eventType, query, resultCount = null, productId = null }) {
    const trimmedQuery = query?.trim()
    if (!trimmedQuery) return

    const { data: { user } } = await supabase.auth.getUser()

    const { error } = await supabase
        .from('search_events')
        .insert({
            event_type: eventType,
            query: trimmedQuery,
            normalized_query: normalizeArabic(trimmedQuery),
            result_count: resultCount,
            product_id: productId,
            user_id: user?.id ?? null,
            session_id: searchSessionId(),
        })

    if (error) throw error
}

export function recordSearchEventSafely(event) {
    void recordSearchEvent(event).catch(() => {
        // Product discovery remains available if analytics is temporarily unavailable.
    })
}

export async function fetchSearchInsights() {
    const { data, error } = await supabase
        .from('search_events')
        .select('event_type, query, normalized_query, created_at')
        .order('created_at', { ascending: false })
        .limit(2000)

    if (error) throw error

    return buildSearchInsights(data)
}
