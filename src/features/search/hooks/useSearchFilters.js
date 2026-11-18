import { useEffect, useMemo, useState } from 'react'
import { applyFilters, updateSearchParams } from '../utils/searchResultsHelpers.js'

export function useSearchFilters({ products, searchParams, setSearchParams }) {
  const query = searchParams.get('q')?.trim() || ''
  const [inputValue, setInputValue] = useState(query)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInputValue(query)
  }, [query])

  const categories = useMemo(
    () => searchParams.get('category')?.split(',').filter(Boolean) || [],
    [searchParams],
  )
  const brands = useMemo(
    () => searchParams.get('brand')?.split(',').filter(Boolean) || [],
    [searchParams],
  )
  const availability = searchParams.get('availability') || 'all'
  const maxPrice = Number(searchParams.get('maxPrice') || 0)
  const allCategories = useMemo(() => [...new Set(products.map((product) => product.category).filter(Boolean))], [products])
  const allBrands = useMemo(() => [...new Set(products.map((product) => product.brand).filter(Boolean))], [products])
  const priceLimit = useMemo(() => Math.ceil(Math.max(0, ...products.map((product) => Number(product.price))) / 100) * 100, [products])
  const visibleProducts = useMemo(() => applyFilters(products, { categories, brands, maxPrice, availability }), [products, categories, brands, maxPrice, availability])

  const toggleFilterValue = (key, currentValues, value) => {
    const nextValues = currentValues.includes(value)
      ? currentValues.filter((item) => item !== value)
      : [...currentValues, value]
    updateSearchParams(searchParams, setSearchParams, { [key]: nextValues.join(','), page: '' })
  }

  const clearFilters = () => updateSearchParams(searchParams, setSearchParams, {
    category: '', brand: '', maxPrice: '', availability: '', page: '',
  })

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const trimmed = inputValue.trim()
    updateSearchParams(searchParams, setSearchParams, { q: trimmed, page: '' })
  }

  const handleTagClick = (tag) => {
    setInputValue(tag)
    updateSearchParams(searchParams, setSearchParams, { q: tag, page: '' })
  }

  const handleAvailabilityChange = (value) => {
    updateSearchParams(searchParams, setSearchParams, { availability: value, page: '' })
  }

  const handleMaxPriceChange = (value) => {
    updateSearchParams(searchParams, setSearchParams, { maxPrice: Number(value) < priceLimit ? value : '', page: '' })
  }

  return {
    inputValue,
    setInputValue,
    categories,
    brands,
    availability,
    maxPrice,
    priceLimit,
    allCategories,
    allBrands,
    visibleProducts,
    toggleFilterValue,
    clearFilters,
    handleSearchSubmit,
    handleTagClick,
    handleAvailabilityChange,
    handleMaxPriceChange,
  }
}
