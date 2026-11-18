import { useCallback, useMemo } from 'react'
import { cachedProductCardFromRow } from '../../utils/productCardCache.js'
import { useCollectionData } from '../../hooks/useCollectionData.js'
import { useCollectionFilters } from '../../hooks/useCollectionFilters.js'

const EMPTY_PRODUCT_ID_SET = new Set()

export function useCollectionPageData(searchParams, setSearchParams, commerce) {
  const { products, allBrands, isLoading, errorMessage } = useCollectionData()

  const {
    wishlistMessage = '',
    wishlistToastType = 'success',
    wishlistProductIdSet = EMPTY_PRODUCT_ID_SET,
    cartProductIdSet = EMPTY_PRODUCT_ID_SET,
    addingProductId = null,
    isLoadingSession = false,
    handleWishlistClick,
    handleQuickBuyClick,
    handleAddToCartClick,
  } = commerce

  const filters = useCollectionFilters(products, searchParams, setSearchParams)

  const formattedProducts = useMemo(
    () => filters.pagedProducts.map(cachedProductCardFromRow),
    [filters.pagedProducts],
  )

  const { handlePageChange, currentPage } = filters
  const handleLoadMore = useCallback(
    () => handlePageChange(currentPage + 1),
    [handlePageChange, currentPage],
  )

  const resolvedCommerce = {
    wishlistMessage,
    wishlistToastType,
    wishlistProductIdSet,
    cartProductIdSet,
    addingProductId,
    isLoadingSession,
    handleWishlistClick,
    handleQuickBuyClick,
    handleAddToCartClick,
  }

  return {
    products,
    allBrands,
    isLoading,
    errorMessage,
    commerce: resolvedCommerce,
    filters,
    formattedProducts,
    handleLoadMore,
  }
}
