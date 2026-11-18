import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useStoredViewMode } from '../hooks/useStoredViewMode.js'
import { useCollectionPageData } from './collection/useCollectionPageData.js'
import { CollectionPageLayout } from '../components/collection-page/CollectionPageLayout.jsx'
export { LoginRequiredWindow } from '../components/LoginRequiredWindow.jsx'

export default function CollectionPage({ commerce = {} }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const { viewMode, handleViewModeChange } = useStoredViewMode()
  const {
    products,
    allBrands,
    isLoading,
    errorMessage,
    commerce: resolvedCommerce,
    filters,
    formattedProducts,
    handleLoadMore,
  } = useCollectionPageData(searchParams, setSearchParams, commerce)

  return (
    <CollectionPageLayout
      dynamicSeoTitle={filters.dynamicSeoTitle}
      viewMode={viewMode}
      onViewModeChange={handleViewModeChange}
      showMobileFilters={showMobileFilters}
      onFilterToggle={() => setShowMobileFilters(true)}
      onCloseFilters={() => setShowMobileFilters(false)}
      filters={filters}
      commerce={resolvedCommerce}
      products={products}
      allBrands={allBrands}
      isLoading={isLoading}
      errorMessage={errorMessage}
      formattedProducts={formattedProducts}
      handleLoadMore={handleLoadMore}
    />
  )
}
