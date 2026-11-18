import { useState } from 'react'
import { createFilterParams, didFilterParamsChange } from './inventoryDataTransforms.js'

/**
 * Owns the filter/sort/search/page state the inventory table UI drives, and the
 * render-time reset of `currentPage` whenever those filter parameters change.
 */
export function useInventoryFilters() {
  const [searchTerm, setSearchTerm] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)

  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedBrand, setSelectedBrand] = useState('all')
  const [sortBy, setSortBy] = useState('none')

  const [currentPage, setCurrentPage] = useState(1)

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

  const handleResetFilters = () => {
    setSelectedCategory('all')
    setSelectedBrand('all')
    setSelectedStatus('all')
    setSortBy('none')
    setSearchTerm('')
  }

  return {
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
    currentPage,
    setCurrentPage,
    filterParams,
    handleResetFilters,
  }
}
