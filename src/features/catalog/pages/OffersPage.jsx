import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { SITE_URL } from '../../../shared/constants/site.js'
import { useStoredViewMode } from '../hooks/useStoredViewMode.js'
import { useOffersListing } from './offers/useOffersListing.js'
import { OffersListingView } from './offers/OffersListingView.jsx'

const EMPTY_PRODUCT_ID_SET = new Set()

export default function OffersPage({ commerce = {} }) {
  useSeo({
    title: 'عروض الموسم والتخفيضات الحصرية',
    description: 'استمتعي بخصومات وتخفيضات حصرية على أفضل منتجات العناية بالبشرة والمكياج والعطور الفاخرة من ميلانو.',
    canonicalUrl: `${SITE_URL}/offers`,
  })

  const { viewMode, handleViewModeChange } = useStoredViewMode()
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const [searchParams, setSearchParams] = useSearchParams()
  const listing = useOffersListing(searchParams, setSearchParams)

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

  return (
    <OffersListingView
      listing={listing}
      viewMode={viewMode}
      onViewModeChange={handleViewModeChange}
      showMobileFilters={showMobileFilters}
      onFilterToggle={() => setShowMobileFilters(true)}
      onCloseFilters={() => setShowMobileFilters(false)}
      wishlistMessage={wishlistMessage}
      wishlistToastType={wishlistToastType}
      wishlistProductIdSet={wishlistProductIdSet}
      cartProductIdSet={cartProductIdSet}
      addingProductId={addingProductId}
      isLoadingSession={isLoadingSession}
      onQuickBuyClick={handleQuickBuyClick}
      onWishlistClick={handleWishlistClick}
      onAddToCartClick={handleAddToCartClick}
    />
  )
}
