import { paramsWithoutPage } from './catalogFilterParams.js'

export function createCatalogFilterHandlers({
  searchParams,
  setSearchParams,
  selectedCategories,
  selectedBrands,
  maxLimit,
}) {
  const handleCategoryToggle = (categoryName) => {
    const nextCategories = selectedCategories.includes(categoryName)
      ? selectedCategories.filter((c) => c !== categoryName)
      : [...selectedCategories, categoryName]

    const next = paramsWithoutPage(searchParams)
    if (nextCategories.length > 0) {
      setSearchParams({ ...next, category: nextCategories.join(',') })
    } else {
      delete next.category
      setSearchParams(next)
    }
  }

  const handleBrandToggle = (brand) => {
    const nextBrands = selectedBrands.includes(brand)
      ? selectedBrands.filter((b) => b !== brand)
      : [...selectedBrands, brand]

    const next = paramsWithoutPage(searchParams)
    if (nextBrands.length > 0) {
      setSearchParams({ ...next, brand: nextBrands.join(',') })
    } else {
      delete next.brand
      setSearchParams(next)
    }
  }

  const handlePriceChange = (val) => {
    const next = paramsWithoutPage(searchParams)
    if (val < maxLimit) {
      setSearchParams({ ...next, maxPrice: val })
    } else {
      delete next.maxPrice
      setSearchParams(next)
    }
  }

  const handleSortChange = (val) => {
    const next = paramsWithoutPage(searchParams)
    if (val !== 'popular') {
      setSearchParams({ ...next, sortBy: val })
    } else {
      delete next.sortBy
      setSearchParams(next)
    }
  }

  const handleClearFilters = () => {
    setSearchParams({})
  }

  return {
    handleCategoryToggle,
    handleBrandToggle,
    handlePriceChange,
    handleSortChange,
    handleClearFilters,
  }
}
