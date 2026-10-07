import { supabase } from '../../../lib/supabaseClient.js'
import { normalizeArabic } from '../../catalog/index.js'

const SESSION_STORAGE_KEY = 'melano_search_session_id'

function createSessionId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID()
    }

    return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function searchSessionId() {
    if (typeof window === 'undefined') return createSessionId()

    const existingId = window.sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (existingId) return existingId

    const nextId = createSessionId()
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, nextId)
    return nextId
}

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

    const groupedQueries = new Map()
    for (const event of data || []) {
        const insight = groupedQueries.get(event.normalized_query) || {
            query: event.query,
            normalizedQuery: event.normalized_query,
            searchCount: 0,
            zeroResultsCount: 0,
            resultClicks: 0,
            cartAdditions: 0,
            lastSearchedAt: event.created_at,
        }

        if (event.event_type === 'search_submitted') insight.searchCount += 1
        if (event.event_type === 'zero_results') insight.zeroResultsCount += 1
        if (event.event_type === 'result_clicked') insight.resultClicks += 1
        if (event.event_type === 'added_to_cart') insight.cartAdditions += 1

        groupedQueries.set(event.normalized_query, insight)
    }

    const queries = [...groupedQueries.values()]
        .sort((first, second) => (
            second.zeroResultsCount - first.zeroResultsCount
            || second.searchCount - first.searchCount
            || new Date(second.lastSearchedAt) - new Date(first.lastSearchedAt)
        ))

    return {
        metrics: {
            searches: (data || []).filter((event) => event.event_type === 'search_submitted').length,
            zeroResults: (data || []).filter((event) => event.event_type === 'zero_results').length,
            resultClicks: (data || []).filter((event) => event.event_type === 'result_clicked').length,
            cartAdditions: (data || []).filter((event) => event.event_type === 'added_to_cart').length,
        },
        queries,
    }
}
