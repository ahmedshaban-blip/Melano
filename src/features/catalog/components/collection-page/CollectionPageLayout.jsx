import { CollectionToolbar } from '../CollectionToolbar.jsx'
import { CollectionSidebar } from '../CollectionSidebar.jsx'
import { CollectionProductsPanel } from './CollectionProductsPanel.jsx'

export function CollectionPageLayout({
  dynamicSeoTitle,
  viewMode,
  onViewModeChange,
  showMobileFilters,
  onFilterToggle,
  onCloseFilters,
  filters,
  commerce,
  products,
  allBrands,
  isLoading,
  errorMessage,
  formattedProducts,
  handleLoadMore,
}) {
  return (
    <>
      <section className="collection-page app-container">
        <h1 className="visually-hidden">{dynamicSeoTitle}</h1>

        {showMobileFilters && (
          <div className="filter-drawer-backdrop" onClick={onCloseFilters} />
        )}

        <CollectionToolbar
          visibleProductCount={filters.filteredProducts.length}
          sortBy={filters.sortBy}
          onSortChange={filters.handleSortChange}
          viewMode={viewMode}
          onViewModeChange={onViewModeChange}
          activeFiltersCount={filters.activeFiltersCount}
          onFilterToggle={onFilterToggle}
        />

        <div className="collection-layout">
          <CollectionSidebar
            selectedCategories={filters.selectedCategories}
            onCategoryToggle={filters.handleCategoryToggle}
            allBrands={allBrands}
            selectedBrands={filters.selectedBrands}
            onBrandToggle={filters.handleBrandToggle}
            onClearFilters={filters.handleClearFilters}
            maxPrice={filters.maxPrice}
            maxLimit={filters.maxLimit}
            onPriceChange={filters.handlePriceChange}
            isOpen={showMobileFilters}
            onClose={onCloseFilters}
          />

          <div className="collection-products">
            <CollectionProductsPanel
              filteredCount={filters.filteredProducts.length}
              viewMode={viewMode}
              onViewModeChange={onViewModeChange}
              commerce={commerce}
              isLoading={isLoading}
              errorMessage={errorMessage}
              hasCatalogProducts={products.length > 0}
              onClearFilters={filters.handleClearFilters}
              products={formattedProducts}
              totalCount={filters.sortedProducts.length}
              onLoadMore={handleLoadMore}
            />
          </div>
        </div>
      </section>
    </>
  )
}
