import { useState, useEffect, useRef } from 'react'
import { searchCatalog, SEARCH_DEBOUNCE_MS } from '../../../../search/index.js'
import { STATIC_NAVIGATION } from './commandPaletteNavigation.js'
import { filterStaticNavigation, mapProductMatches, mapOrderMatches, mapClientMatches } from './commandPaletteMappers.js'

/**
 * Query/results state for the command palette: focus on open, reset on open,
 * debounced catalogue search plus static-navigation matches.
 */
export function useCommandPaletteSearch({ isOpen }) {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen)
  const inputRef = useRef(null)

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen)
    if (isOpen) {
      setQuery('')
      setSelectedIndex(0)
    }
  }

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 50)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  useEffect(() => {
    let isMounted = true

    async function executeSearch() {
      const trimmed = query.trim()
      if (!trimmed) {
        setResults(STATIC_NAVIGATION)
        return
      }

      setLoading(true)
      // Filter static navigation first
      const navMatches = filterStaticNavigation(STATIC_NAVIGATION, trimmed)

      try {
        const { products, orders, customers: clients } = await searchCatalog(trimmed, { limit: 4 })

        if (!isMounted) return

        setResults([
          ...navMatches,
          ...mapProductMatches(products),
          ...mapOrderMatches(orders),
          ...mapClientMatches(clients)
        ])
      } catch (err) {
        console.error('Error in command palette search:', err)
        if (isMounted) setResults(navMatches)
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    const timer = setTimeout(executeSearch, SEARCH_DEBOUNCE_MS)
    return () => {
      isMounted = false
      clearTimeout(timer)
    }
  }, [query])

  return { query, setQuery, loading, results, selectedIndex, setSelectedIndex, inputRef }
}
