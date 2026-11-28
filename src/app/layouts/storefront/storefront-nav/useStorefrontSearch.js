import { useDeferredValue, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchProducts, searchSuggestionsFromProducts } from '../../../../features/catalog/index.js'
import { productUrlPath } from '../../../../shared/utils/productSlug.js'

const SEARCH_DEBOUNCE_MS = 250
const createEmptySuggestions = () => ({ products: [], brands: [], categories: [] })

// Owns the storefront search box: the debounced suggestion fetch, the
// click-outside that closes the dropdown, and the navigation handlers. Stale
// responses are ignored via the `isCurrent` flag.
export function useStorefrontSearch({ onCloseMobileMenu }) {
  const navigate = useNavigate()
  const [searchValue, setSearchValue] = useState('')
  const deferredSearchValue = useDeferredValue(searchValue)
  const [activeSearchSurface, setActiveSearchSurface] = useState(null)
  const [suggestions, setSuggestions] = useState(createEmptySuggestions)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const navRef = useRef(null)

  useEffect(() => {
    const query = deferredSearchValue.trim()
    if (!query) return undefined

    let isCurrent = true
    const timer = window.setTimeout(async () => {
      setIsLoading(true)
      setError('')

      try {
        const products = await searchProducts(query)
        if (isCurrent) setSuggestions(searchSuggestionsFromProducts(products, query))
      } catch {
        if (isCurrent) setError('تعذر تحميل اقتراحات البحث حالياً.')
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }, SEARCH_DEBOUNCE_MS)

    return () => {
      isCurrent = false
      window.clearTimeout(timer)
    }
  }, [deferredSearchValue])

  useEffect(() => {
    const handlePointerDown = (event) => { if (!navRef.current?.contains(event.target)) setActiveSearchSurface(null) }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [])

  const closeSearch = () => { setActiveSearchSurface(null); onCloseMobileMenu?.() }
  const handleSearchChange = (nextValue) => {
    setSearchValue(nextValue)
    if (!nextValue.trim()) {
      setSuggestions(createEmptySuggestions())
      setError('')
      setIsLoading(false)
    }
  }
  const submitSearch = (event) => { event.preventDefault(); const query = searchValue.trim(); if (!query) return; closeSearch(); navigate(`/search?q=${encodeURIComponent(query)}`) }
  const selectProduct = (product) => { closeSearch(); navigate(productUrlPath(product)) }
  const selectFilter = (key, value) => { closeSearch(); navigate(`/search?q=${encodeURIComponent(searchValue.trim())}&${key}=${encodeURIComponent(value)}`) }

  return {
    navRef,
    searchValue,
    suggestions,
    isLoading,
    error,
    activeSearchSurface,
    setActiveSearchSurface,
    handleSearchChange,
    submitSearch,
    selectProduct,
    selectFilter,
  }
}
