import { useState } from 'react'
import {
  INVENTORY_ITEMS_PER_PAGE,
  createFilterParams,
  didFilterParamsChange,
  filterProducts,
  getInventoryMetrics,
  getInventoryOptions,
  paginateProducts,
  sortProducts,
} from './inventoryDataTransforms.js'
import { useInventoryProducts } from './useInventoryProducts.js'
import { useInventoryExport } from './useInventoryExport.js'
import { useInventoryDiscounts } from './useInventoryDiscounts.js'

/**
 * Composes the inventory admin state from three concerns — product loading,
 * Excel export, and discount mutations — and owns the filter/sort/pagination
 * state that the table UI drives.
 */
export function useInventoryData() {
  const [searchTerm, setSearchTerm] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)

  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedBrand, setSelectedBrand] = useState('all')
  const [sortBy, setSortBy] = useState('none')

  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = INVENTORY_ITEMS_PER_PAGE

  const { products, isLoading, errorMessage, loadProducts, removeProduct } = useInventoryProducts()

  const [prevFilterParams, setPrevFilterParams] = useState({
    searchTerm,
    selectedCategory,
    selectedStatus,
    selectedBrand,
    sortBy,
  })
  const filterParams = createFilterParams({ searchTerm, selectedCategory, selectedStatus, selectedBrand, sortBy })

  if (didFilterParamsChange(prevFilterParams, filterParams)) {
    setPrevFilterParams(filterParams)
    setCurrentPage(1)
  }

  const {
    totalProductsCount,
    activeBrandsCount,
    lowStockCount,
    totalInventoryValue,
  } = getInventoryMetrics(products)

  const { categoriesList, brandsList } = getInventoryOptions(products)

  const filteredProducts = filterProducts(products, filterParams)
  const sortedProducts = sortProducts(filteredProducts, sortBy)
  const { totalPages, paginatedProducts } = paginateProducts(sortedProducts, currentPage, itemsPerPage)

  // Incremental loading UI: `currentPage` still drives how many batches are
  // revealed, but instead of slicing a single page we accumulate every loaded
  // batch from the start. The original paginated slice is kept untouched so the
  // existing pagination logic (and its consumers) keep working unchanged.
  const visibleCount = currentPage * itemsPerPage
  const visibleProducts = sortedProducts.slice(0, visibleCount)
  const hasMoreProducts = visibleCount < sortedProducts.length

  const { isExporting, handleExport } = useInventoryExport(sortedProducts)

  const discounts = useInventoryDiscounts({ removeProduct, sortedProducts, loadProducts })

  const handleResetFilters = () => {
    setSelectedCategory('all')
    setSelectedBrand('all')
    setSelectedStatus('all')
    setSortBy('none')
    setSearchTerm('')
  }

  return {
    products,
    isLoading,
    errorMessage,
    searchTerm,
    setSearchTerm,
    searchFocused,
    setSearchFocused,
    isFilterOpen,
    setIsFilterOpen,
    selectedCategory,
    setSelectedCategory,
    selectedStatus,
    setSelectedStatus,
    selectedBrand,
    setSelectedBrand,
    sortBy,
    setSortBy,
    isExporting,
    currentPage,
    setCurrentPage,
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
    handleResetFilters,
    ...discounts,
  }
}