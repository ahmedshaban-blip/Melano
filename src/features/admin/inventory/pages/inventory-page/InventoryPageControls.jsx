import { InventoryToolbar } from '../../components/InventoryToolbar.jsx'
import { InventoryTable } from '../../components/InventoryTable.jsx'

export function InventoryPageControls({ inventory, onOpenImageAudit }) {
  const handleLoadMoreProducts = () => {
    if (!inventory.hasMoreProducts) return
    inventory.setCurrentPage((prev) => prev + 1)
  }

  return (
    <section className="table-controls-wrapper">
      <InventoryToolbar
        searchTerm={inventory.searchTerm}
        setSearchTerm={inventory.setSearchTerm}
        searchFocused={inventory.searchFocused}
        setSearchFocused={inventory.setSearchFocused}
        isFilterOpen={inventory.isFilterOpen}
        setIsFilterOpen={inventory.setIsFilterOpen}
        isExporting={inventory.isExporting}
        handleExport={inventory.handleExport}
        onOpenBulkDiscount={() => inventory.setIsBulkDiscountOpen(true)}
        onOpenImageAudit={onOpenImageAudit}
        selectedCategory={inventory.selectedCategory}
        setSelectedCategory={inventory.setSelectedCategory}
        categoriesList={inventory.categoriesList}
        selectedBrand={inventory.selectedBrand}
        setSelectedBrand={inventory.setSelectedBrand}
        brandsList={inventory.brandsList}
        selectedStatus={inventory.selectedStatus}
        setSelectedStatus={inventory.setSelectedStatus}
        sortBy={inventory.sortBy}
        setSortBy={inventory.setSortBy}
        handleResetFilters={inventory.handleResetFilters}
      />

      <InventoryTable
        isLoading={inventory.isLoading}
        paginatedProducts={inventory.visibleProducts}
        deletingProductId={inventory.deletingProductId}
        resettingProductId={inventory.resettingProductId}
        onDeleteProduct={inventory.productDeleted}
        onResetProductDiscount={inventory.handleResetProductDiscount}
        onReapplyProductDiscount={inventory.handleReapplyProductDiscount}
        onOpenQuickDiscount={(prod) => inventory.setQuickDiscountProduct(prod)}
        sortedProductsCount={inventory.sortedProducts.length}
        visibleCount={inventory.visibleCount}
        onLoadMore={handleLoadMoreProducts}
      />
    </section>
  )
}
