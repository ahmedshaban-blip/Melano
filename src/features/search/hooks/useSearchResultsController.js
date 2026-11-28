import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { SITE_URL } from '../../../shared/constants/site.js'
import { useCart } from '../../cart/index.js'
import { useAuthSession } from '../../auth/index.js'
import { recordSearchEventSafely } from '../services/searchAnalyticsService.js'
import { usePopularTags } from './usePopularTags.js'
import { useSearchProducts } from './useSearchProducts.js'
import { useSearchFilters } from './useSearchFilters.js'
import { useSearchAvailabilityRequest } from './useSearchAvailabilityRequest.js'

export function useSearchResultsController() {
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { user, isLoadingSession } = useAuthSession()
  const { addItem, addingProductId, cartItems } = useCart()
  const query = searchParams.get('q')?.trim() || ''

  const popularTags = usePopularTags()
  const { products, loadedQuery, searchError } = useSearchProducts(query)
  const filters = useSearchFilters({ products, searchParams, setSearchParams })
  const request = useSearchAvailabilityRequest({
    user, isLoadingSession, location, navigate, query, searchParams, setSearchParams,
  })

  const isLoading = Boolean(query) && loadedQuery !== query
  const errorMessage = searchError.query === query ? searchError.message : ''

  useSeo({
    title: query ? `نتائج البحث عن ${query}` : 'البحث',
    description: 'ابحثي في منتجات ميلانو حسب الاسم أو العلامة التجارية أو الفئة.',
    canonicalUrl: `${SITE_URL}/search`,
  })

  const handleResultClick = (productId) => {
    recordSearchEventSafely({
      eventType: 'result_clicked',
      query,
      productId,
    })
  }

  const handleAddToCart = async (product) => {
    await addItem(product)
    recordSearchEventSafely({
      eventType: 'added_to_cart',
      query,
      productId: product.id,
    })
  }

  const hasNoCatalogMatches = !isLoading && !errorMessage && products.length === 0

  return {
    query,
    popularTags,
    cartItems,
    addingProductId,
    isLoading,
    errorMessage,
    hasNoCatalogMatches,
    handleResultClick,
    handleAddToCart,
    ...filters,
    ...request,
  }
}
