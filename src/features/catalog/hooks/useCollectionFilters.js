import { useCallback, useMemo } from 'react'
import { PRODUCTS_PER_PAGE } from '../constants/constants.js'
import { createCatalogFilterHandlers } from './catalogFilterHandlers.js'
import { filterCatalogProducts, sortCatalogProducts } from './catalogProductSelectors.js'
import { readCatalogFilterParams, readSelectedBrands, readSelectedCategories } from './catalogFilterParams.js'
import { useCollectionFiltersSeo } from './useCollectionFiltersSeo.js'

export function useCollectionFilters(products, searchParams, setSearchParams) {
  // Calculate dynamic maxLimit from actual products in database
  const maxLimit = useMemo(() => {
    return products.length > 0
      ? Math.ceil(Math.max(...products.map((p) => Number(p.price))) / 100) * 100
      : 1000
  }, [products])

  const selectedCategories = useMemo(() => readSelectedCategories(searchParams), [searchParams])
  const selectedBrands = useMemo(() => readSelectedBrands(searchParams), [searchParams])

  const dynamicSeoTitle = useCollectionFiltersSeo(selectedCategories, selectedBrands)

  const { priceParam, maxPrice, currentPage, sortBy } = readCatalogFilterParams(searchParams, maxLimit)

  const {
    handleCategoryToggle,
    handleBrandToggle,
    handlePriceChange,
    handleSortChange,
    handleClearFilters,
  } = createCatalogFilterHandlers({
    searchParams, setSearchParams, selectedCategories, selectedBrands, maxLimit,
  })

  const handlePageChange = useCallback((page) => {
    const currentParams = Object.fromEntries(searchParams.entries())
    setSearchParams({ ...currentParams, page }, { replace: true, preventScrollReset: true })
  }, [searchParams, setSearchParams])

  const filteredProducts = useMemo(
    () => filterCatalogProducts(products, selectedCategories, selectedBrands, maxPrice),
    [products, selectedCategories, selectedBrands, maxPrice],
  )

  const sortedProducts = useMemo(
    () => sortCatalogProducts(filteredProducts, sortBy),
    [filteredProducts, sortBy],
  )

  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / PRODUCTS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const visibleProductCount = Math.min(safePage * PRODUCTS_PER_PAGE, sortedProducts.length)
  const pagedProducts = useMemo(
    () => sortedProducts.slice(0, visibleProductCount),
    [sortedProducts, visibleProductCount],
  )

  const activeFiltersCount = selectedCategories.length + selectedBrands.length + (priceParam ? 1 : 0)

  return {
    selectedCategories,
    selectedBrands,
    maxLimit,
    maxPrice,
    sortBy,
    currentPage: safePage,
    dynamicSeoTitle,
    activeFiltersCount,
    filteredProducts,
    sortedProducts,
    visibleProductCount,
    pagedProducts,
    handleCategoryToggle,
    handleBrandToggle,
    handlePriceChange,
    handleSortChange,
    handleClearFilters,
    handlePageChange,
  }
}
