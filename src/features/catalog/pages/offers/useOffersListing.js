import { useCallback, useMemo } from 'react'
import { ALL_CATEGORIES } from '../../constants/constants.js'
import { useCollectionData } from '../../hooks/useCollectionData.js'
import { useProductListing } from '../../useProductListing.js'
import { cachedProductCardFromRow } from '../../utils/productCardCache.js'

export function useOffersListing(searchParams, setSearchParams) {
  const { products, isLoading, errorMessage } = useCollectionData()

  const offerProducts = useMemo(() => {
    return products.filter(
      (p) => p.original_price && Number(p.original_price) > Number(p.price)
    )
  }, [products])

  const discountedBrands = useMemo(() => {
    return [...new Set(offerProducts.map((p) => p.brand).filter(Boolean))].sort()
  }, [offerProducts])

  const discountedCategories = useMemo(() => {
    const categoriesInOffers = new Set(offerProducts.map((p) => p.category))
    return ALL_CATEGORIES.filter((cat) => categoriesInOffers.has(cat))
  }, [offerProducts])

  const {
    selectedCategories,
    selectedBrands,
    maxLimit,
    maxPrice,
    sortBy,
    currentPage,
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
  } = useProductListing(offerProducts, searchParams, setSearchParams)

  const formattedProducts = pagedProducts.map(cachedProductCardFromRow)

  const handleLoadMore = useCallback(
    () => handlePageChange(currentPage + 1),
    [handlePageChange, currentPage],
  )

  return {
    categories: discountedCategories,
    selectedCategories,
    handleCategoryToggle,
    allBrands: discountedBrands,
    selectedBrands,
    handleBrandToggle,
    handleClearFilters,
    maxPrice,
    maxLimit,
    handlePriceChange,
    sortBy,
    handleSortChange,
    activeFiltersCount,
    products: formattedProducts,
    hasCatalogProducts: offerProducts.length > 0,
    filteredCount: filteredProducts.length,
    visibleCount: visibleProductCount,
    totalCount: sortedProducts.length,
    isLoading,
    errorMessage,
    handleLoadMore,
  }
}
