import { ProductListing } from '../../ProductListing.jsx'
import { OffersBreadcrumbs } from './OffersBreadcrumbs.jsx'
import { OffersEmptyState } from './OffersEmptyState.jsx'

export function OffersListingView({
  listing,
  viewMode,
  onViewModeChange,
  showMobileFilters,
  onFilterToggle,
  onCloseFilters,
  wishlistMessage,
  wishlistToastType,
  wishlistProductIdSet,
  cartProductIdSet,
  addingProductId,
  isLoadingSession,
  onQuickBuyClick,
  onWishlistClick,
  onAddToCartClick,
}) {
  return (
    <section className="collection-page app-container" dir="rtl">
      <h1 className="visually-hidden">عروض الموسم والتخفيضات الحصرية</h1>
      <ProductListing
        breadcrumbs={<OffersBreadcrumbs />}
        categories={listing.categories}
        selectedCategories={listing.selectedCategories}
        onCategoryToggle={listing.handleCategoryToggle}
        allBrands={listing.allBrands}
        selectedBrands={listing.selectedBrands}
        onBrandToggle={listing.handleBrandToggle}
        onClearFilters={listing.handleClearFilters}
        maxPrice={listing.maxPrice}
        maxLimit={listing.maxLimit}
        onPriceChange={listing.handlePriceChange}
        sortBy={listing.sortBy}
        onSortChange={listing.handleSortChange}
        viewMode={viewMode}
        onViewModeChange={onViewModeChange}
        activeFiltersCount={listing.activeFiltersCount}
        showMobileFilters={showMobileFilters}
        onFilterToggle={onFilterToggle}
        onCloseFilters={onCloseFilters}
        wishlistMessage={wishlistMessage}
        wishlistToastType={wishlistToastType}
        isLoading={listing.isLoading}
        errorMessage={listing.errorMessage}
        hasCatalogProducts={listing.hasCatalogProducts}
        filteredCount={listing.filteredCount}
        products={listing.products}
        wishlistProductIdSet={wishlistProductIdSet}
        cartProductIdSet={cartProductIdSet}
        addingProductId={addingProductId}
        isLoadingSession={isLoadingSession}
        onQuickBuyClick={onQuickBuyClick}
        onWishlistClick={onWishlistClick}
        onAddToCartClick={onAddToCartClick}
        visibleCount={listing.visibleCount}
        totalCount={listing.totalCount}
        onLoadMore={listing.handleLoadMore}
        renderEmpty={({ hasCatalogProducts: hasOffers, onClearFilters: onClear }) => (
          <OffersEmptyState hasCatalogProducts={hasOffers} onClearFilters={onClear} />
        )}
      />
    </section>
  )
}
