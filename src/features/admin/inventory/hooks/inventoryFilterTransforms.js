import { INVENTORY_ITEMS_PER_PAGE } from './inventoryDataConstants.js'

export function createFilterParams({ searchTerm, selectedCategory, selectedStatus, selectedBrand, sortBy }) {
  return {
    searchTerm,
    selectedCategory,
    selectedStatus,
    selectedBrand,
    sortBy,
  }
}

export function didFilterParamsChange(prevParams, nextParams) {
  return (
    prevParams.searchTerm !== nextParams.searchTerm ||
    prevParams.selectedCategory !== nextParams.selectedCategory ||
    prevParams.selectedStatus !== nextParams.selectedStatus ||
    prevParams.selectedBrand !== nextParams.selectedBrand ||
    prevParams.sortBy !== nextParams.sortBy
  )
}

export function filterProducts(products, { searchTerm, selectedCategory, selectedStatus, selectedBrand }) {
  const term = searchTerm.toLowerCase()

  return products.filter((prod) => {
    const matchesSearch = (
      prod.title.toLowerCase().includes(term) ||
      (prod.brand && prod.brand.toLowerCase().includes(term)) ||
      (prod.category && prod.category.toLowerCase().includes(term))
    )
    const matchesCategory = selectedCategory === 'all' || prod.category === selectedCategory
    const matchesStatus = selectedStatus === 'all' || prod.status === selectedStatus
    const matchesBrand = selectedBrand === 'all' || prod.brand === selectedBrand

    return matchesSearch && matchesCategory && matchesStatus && matchesBrand
  })
}

export function sortProducts(products, sortBy) {
  return [...products].sort((a, b) => {
    if (sortBy === 'price-asc') return a.priceRaw - b.priceRaw
    if (sortBy === 'price-desc') return b.priceRaw - a.priceRaw
    if (sortBy === 'name-asc') return a.title.localeCompare(b.title, 'ar')
    return 0
  })
}

export function paginateProducts(products, currentPage, itemsPerPage = INVENTORY_ITEMS_PER_PAGE) {
  const totalPages = Math.ceil(products.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage

  return {
    totalPages,
    paginatedProducts: products.slice(startIndex, endIndex),
  }
}
