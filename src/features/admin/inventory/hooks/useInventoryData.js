import { useInventoryFilters } from './useInventoryFilters.js'
import { useInventoryProducts } from './useInventoryProducts.js'
import { useInventoryExport } from './useInventoryExport.js'
import { useInventoryDiscounts } from './useInventoryDiscounts.js'
import { INVENTORY_ITEMS_PER_PAGE, filterProducts, getInventoryMetrics, getInventoryOptions, paginateProducts, sortProducts } from './inventoryDataTransforms.js'

/**
 * Composes the inventory admin state from three concerns — product loading,
 * Excel export, and discount mutations — and owns the filter/sort/pagination
 * state that the table UI drives.
 */
export function useInventoryData() {
  const filters = useInventoryFilters()
  const itemsPerPage = INVENTORY_ITEMS_PER_PAGE

  const { products, isLoading, errorMessage, loadProducts, removeProduct } = useInventoryProducts()

  const {
    totalProductsCount,
    activeBrandsCount,
    lowStockCount,
    totalInventoryValue,
  } = getInventoryMetrics(products)

  const { categoriesList, brandsList } = getInventoryOptions(products)

  const filteredProducts = filterProducts(products, filters.filterParams)
  const sortedProducts = sortProducts(filteredProducts, filters.sortBy)
  const { totalPages, paginatedProducts } = paginateProducts(sortedProducts, filters.currentPage, itemsPerPage)

  // Incremental loading UI: `currentPage` still drives how many batches are
  // revealed, but instead of slicing a single page we accumulate every loaded
  // batch from the start. The original paginated slice is kept untouched so the
  // existing pagination logic (and its consumers) keep working unchanged.
  const visibleCount = filters.currentPage * itemsPerPage
  const visibleProducts = sortedProducts.slice(0, visibleCount)
  const hasMoreProducts = visibleCount < sortedProducts.length

  const { isExporting, handleExport } = useInventoryExport(sortedProducts)
  const discounts = useInventoryDiscounts({ removeProduct, sortedProducts, loadProducts })

  return {
    products,
    isLoading,
    errorMessage,
    searchTerm: filters.searchTerm,
    setSearchTerm: filters.setSearchTerm,
    searchFocused: filters.searchFocused,
    setSearchFocused: filters.setSearchFocused,
    isFilterOpen: filters.isFilterOpen,
    setIsFilterOpen: filters.setIsFilterOpen,
    selectedCategory: filters.selectedCategory,
    setSelectedCategory: filters.setSelectedCategory,
    selectedStatus: filters.selectedStatus,
    setSelectedStatus: filters.setSelectedStatus,
    selectedBrand: filters.selectedBrand,
    setSelectedBrand: filters.setSelectedBrand,
    sortBy: filters.sortBy,
    setSortBy: filters.setSortBy,
    isExporting,
    currentPage: filters.currentPage,
    setCurrentPage: filters.setCurrentPage,
    totalProductsCount,
    activeBrandsCount,
    lowStockCount,
    totalInventoryValue,
    categoriesList,
    brandsList,
    filteredProducts,
    sortedProducts,
    totalPages,
    paginatedProducts,
    visibleProducts,
    visibleCount,
    hasMoreProducts,
    handleExport,
    handleResetFilters: filters.handleResetFilters,
    ...discounts,
  }
}
