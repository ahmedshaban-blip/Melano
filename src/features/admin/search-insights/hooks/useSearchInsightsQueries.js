import { useEffect, useMemo, useState } from 'react'
import { fetchSearchInsights } from '../../../search/index.js'
import { normalizeArabic } from '../../../catalog/index.js'

/**
 * Search-insights query data + filters. Kept separate from the availability
 * request state so each hook stays small.
 */
export function useSearchInsightsQueries() {
  const [insights, setInsights] = useState({
    metrics: { searches: 0, zeroResults: 0, resultClicks: 0, cartAdditions: 0 },
    queries: [],
  })
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [period, setPeriod] = useState('30-days')
  const [queryFilter, setQueryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('zero-results')

  useEffect(() => {
    let isMounted = true

    fetchSearchInsights(period)
      .then((result) => {
        if (isMounted) setInsights(result)
      })
      .catch((error) => {
        if (isMounted) setErrorMessage(error.message || 'تعذر تحميل بيانات البحث.')
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => { isMounted = false }
  }, [period])

  const filteredQueries = useMemo(() => {
    const normalizedFilter = normalizeArabic(queryFilter)
    return insights.queries
      .filter((insight) => (
        !normalizedFilter || insight.normalizedQuery.includes(normalizedFilter)
      ))
      .filter((insight) => {
        if (statusFilter === 'zero-results') return insight.zeroResultsCount > 0
        if (statusFilter === 'engaged') return insight.resultClicks > 0 || insight.cartAdditions > 0
        return true
      })
      .sort((first, second) => {
        if (sortBy === 'most-searched') {
          return second.searchCount - first.searchCount || new Date(second.lastSearchedAt) - new Date(first.lastSearchedAt)
        }
        if (sortBy === 'newest') {
          return new Date(second.lastSearchedAt) - new Date(first.lastSearchedAt)
        }
        return second.zeroResultsCount - first.zeroResultsCount
          || second.searchCount - first.searchCount
          || new Date(second.lastSearchedAt) - new Date(first.lastSearchedAt)
      })
  }, [insights.queries, queryFilter, sortBy, statusFilter])

  return {
    insights, isLoading, errorMessage, period, setPeriod,
    queryFilter, setQueryFilter, statusFilter, setStatusFilter, sortBy, setSortBy,
    filteredQueries,
  }
}
