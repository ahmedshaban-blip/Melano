import { useEffect, useState } from 'react'
import { activeProductRows } from '../../catalog/index.js'
import { FALLBACK_POPULAR_TAGS } from '../utils/searchResultsHelpers.js'

export function usePopularTags() {
  const [popularTags, setPopularTags] = useState([])

  useEffect(() => {
    let isMounted = true

    activeProductRows()
      .then((allProducts) => {
        if (!isMounted) return

        const tags = allProducts
          .map((product) => product.title)
          .filter(Boolean)
          .slice(0, 6)
        setPopularTags(tags)
      })
      .catch((error) => {
        console.error('Failed to load popular tags:', error)
        if (isMounted) setPopularTags(FALLBACK_POPULAR_TAGS)
      })

    return () => {
      isMounted = false
    }
  }, [])

  return popularTags
}
