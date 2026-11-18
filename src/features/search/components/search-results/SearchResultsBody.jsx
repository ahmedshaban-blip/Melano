import { SearchResultsFilters } from './SearchResultsFilters.jsx'
import { SearchResultsContent } from './SearchResultsContent.jsx'

export function SearchResultsBody({ controller }) {
  const {
    allCategories,
    allBrands,
    categories,
    brands,
    availability,
    maxPrice,
    priceLimit,
    clearFilters,
    toggleFilterValue,
    handleAvailabilityChange,
    handleMaxPriceChange,
    notice,
    isLoading,
    errorMessage,
    visibleProducts,
    query,
    cartItems,
    addingProductId,
    openAvailabilityRequest,
    hasNoCatalogMatches,
    handleResultClick,
    handleAddToCart,
    handleOutOfStockNotice,
  } = controller

  return (
    <div className="search-results-layout">
      <SearchResultsFilters
        allCategories={allCategories}
        allBrands={allBrands}
        categories={categories}
        brands={brands}
        availability={availability}
        maxPrice={maxPrice}
        priceLimit={priceLimit}
        onClearFilters={clearFilters}
        onToggleFilterValue={toggleFilterValue}
        onAvailabilityChange={handleAvailabilityChange}
        onMaxPriceChange={handleMaxPriceChange}
      />

      <SearchResultsContent
        notice={notice}
        isLoading={isLoading}
        errorMessage={errorMessage}
        visibleProducts={visibleProducts}
        query={query}
        cartItems={cartItems}
        addingProductId={addingProductId}
        onClearFilters={clearFilters}
        onOpenAvailabilityRequest={openAvailabilityRequest}
        hasNoCatalogMatches={hasNoCatalogMatches}
        onResultClick={handleResultClick}
        onAddToCart={handleAddToCart}
        onOutOfStockNotice={handleOutOfStockNotice}
      />
    </div>
  )
}
