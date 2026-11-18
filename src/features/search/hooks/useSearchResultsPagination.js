import { useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SEARCH_RESULTS_PAGE_SIZE, parsePage } from '../utils/searchResultsPagination.js'

export function useSearchResultsPagination({ visibleProducts, isLoading, errorMessage }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const resultsStartRef = useRef(null)
  const totalPages = Math.max(1, Math.ceil(visibleProducts.length / SEARCH_RESULTS_PAGE_SIZE))
  const pageParam = searchParams.get('page')
  const currentPage = Math.min(parsePage(pageParam), totalPages)
  const pageStart = (currentPage - 1) * SEARCH_RESULTS_PAGE_SIZE
  const pageProducts = visibleProducts.slice(pageStart, pageStart + SEARCH_RESULTS_PAGE_SIZE)

  useEffect(() => {
    if (isLoading || errorMessage || !pageParam || pageParam === String(currentPage)) return
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('page', String(currentPage))
    setSearchParams(nextParams, { replace: true, preventScrollReset: true })
  }, [currentPage, errorMessage, isLoading, pageParam, searchParams, setSearchParams])

  const changePage = (page) => {
    const nextPage = Math.min(Math.max(page, 1), totalPages)
    if (nextPage === currentPage) return
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('page', String(nextPage))
    setSearchParams(nextParams, { preventScrollReset: true })
    window.requestAnimationFrame(() => {
      resultsStartRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  return { totalPages, currentPage, pageProducts, changePage, resultsStartRef }
}
