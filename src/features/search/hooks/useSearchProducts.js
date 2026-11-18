import { useEffect, useState } from 'react'
import { searchProducts } from '../../catalog/index.js'
import { recordSearchEventSafely } from '../services/searchAnalyticsService.js'

export function useSearchProducts(query) {
  const [products, setProducts] = useState([])
  const [loadedQuery, setLoadedQuery] = useState('')
  const [searchError, setSearchError] = useState({ query: '', message: '' })

  useEffect(() => {
    let isMounted = true
    if (!query) return undefined

    searchProducts(query)
      .then((results) => {
        if (isMounted) {
          setProducts(results)
          setSearchError({ query: '', message: '' })
          setLoadedQuery(query)
          recordSearchEventSafely({
            eventType: 'search_submitted',
            query,
            resultCount: results.length,
          })
          if (results.length === 0) {
            recordSearchEventSafely({
              eventType: 'zero_results',
              query,
              resultCount: 0,
            })
          }
        }
      })
      .catch((error) => {
        if (isMounted) {
          setSearchError({ query, message: error.message || 'تعذر تحميل نتائج البحث.' })
          setLoadedQuery(query)
        }
      })

    return () => { isMounted = false }
  }, [query])

  return { products, loadedQuery, searchError }
}
