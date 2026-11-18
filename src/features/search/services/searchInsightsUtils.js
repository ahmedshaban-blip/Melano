export function buildSearchInsights(data) {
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
