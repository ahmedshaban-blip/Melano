import { useCallback, useMemo } from 'react'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { PRODUCTS_PER_PAGE } from '../constants/constants.js'

export function useCollectionFilters(products, searchParams, setSearchParams) {
  // Calculate dynamic maxLimit from actual products in database
  const maxLimit = useMemo(() => {
    return products.length > 0
      ? Math.ceil(Math.max(...products.map((p) => Number(p.price))) / 100) * 100
      : 1000
  }, [products])

  const selectedCategories = useMemo(() => {
    const categoryParam = searchParams.get('category')
    return categoryParam
      ? categoryParam.split(',').map((categoryName) => decodeURIComponent(categoryName))
      : []
  }, [searchParams])

  const selectedBrands = useMemo(() => {
    const brandParam = searchParams.get('brand')
    return brandParam
      ? brandParam.split(',').map((b) => decodeURIComponent(b))
      : []
  }, [searchParams])

  const dynamicSeoTitle = useMemo(() => {
    if (selectedCategories.length === 1) {
      return `مستحضرات ${selectedCategories[0]}`
    }
    if (selectedBrands.length === 1) {
      return `ماركة ${selectedBrands[0]}`
    }
    return 'المجموعة الكاملة'
  }, [selectedCategories, selectedBrands])

  const dynamicSeoDescription = useMemo(() => {
    if (selectedCategories.length === 1) {
      return `تصفحي أحدث مستحضرات ${selectedCategories[0]} الفاخرة من متجر ميلانو. منتجات تجميل وعناية أصلية وعالية الجودة.`
    }
    return 'تصفحي مجموعتنا الكاملة من مستحضرات التجميل والعناية بالبشرة والشعر والعطور الفاخرة في متجر ميلانو.'
  }, [selectedCategories])

  useSeo({
    title: dynamicSeoTitle,
    description: dynamicSeoDescription,
    canonicalUrl: 'https://melano.store/collection',
  })

  const priceParam = searchParams.get('maxPrice')
  const maxPrice = priceParam ? Number(priceParam) : maxLimit
  const currentPage = Math.max(1, Number(searchParams.get('page') || 1))
  const sortBy = searchParams.get('sortBy') || 'popular'

  const handleCategoryToggle = (categoryName) => {
    const nextCategories = selectedCategories.includes(categoryName)
      ? selectedCategories.filter((c) => c !== categoryName)
      : [...selectedCategories, categoryName]

    const currentParams = Object.fromEntries(searchParams.entries())
    const next = { ...currentParams }
    delete next.page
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

    const currentParams = Object.fromEntries(searchParams.entries())
    const next = { ...currentParams }
    delete next.page
    if (nextBrands.length > 0) {
      setSearchParams({ ...next, brand: nextBrands.join(',') })
    } else {
      delete next.brand
      setSearchParams(next)
    }
  }

  const handlePriceChange = (val) => {
    const currentParams = Object.fromEntries(searchParams.entries())
    const next = { ...currentParams }
    delete next.page
    if (val < maxLimit) {
      setSearchParams({ ...next, maxPrice: val })
    } else {
      delete next.maxPrice
      setSearchParams(next)
    }
  }

  const handleSortChange = (val) => {
    const currentParams = Object.fromEntries(searchParams.entries())
    const next = { ...currentParams }
    delete next.page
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

  const handlePageChange = useCallback((page) => {
    const currentParams = Object.fromEntries(searchParams.entries())
    setSearchParams({ ...currentParams, page }, { replace: true, preventScrollReset: true })
  }, [searchParams, setSearchParams])

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(p.category)
      const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(p.brand)
      const matchesPrice = Number(p.price) <= maxPrice
      return matchesCategory && matchesBrand && matchesPrice
    })
  }, [products, selectedCategories, selectedBrands, maxPrice])

  const sortedProducts = useMemo(() => {
    const productsCopy = [...filteredProducts]
    if (sortBy === 'price-asc') {
      return productsCopy.sort((a, b) => Number(a.price) - Number(b.price))
    }
    if (sortBy === 'price-desc') {
      return productsCopy.sort((a, b) => Number(b.price) - Number(a.price))
    }
    if (sortBy === 'newest') {
      return productsCopy.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    }
    return productsCopy
  }, [filteredProducts, sortBy])

  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / PRODUCTS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const visibleProductCount = Math.min(safePage * PRODUCTS_PER_PAGE, sortedProducts.length)
  const pagedProducts = useMemo(
    () => sortedProducts.slice(0, visibleProductCount),
    [sortedProducts, visibleProductCount],
  )

  const activeFiltersCount = selectedCategories.length + selectedBrands.length + (priceParam ? 1 : 0)

  return {
    selectedCategories,
    selectedBrands,
    maxLimit,
    maxPrice,
    sortBy,
    currentPage: safePage,
    dynamicSeoTitle,
    activeFiltersCount,
    filteredProducts,
    sortedProducts,
    visibleProductCount,
    pagedProducts,
    handleCategoryToggle,
    handleBrandToggle,
    handlePriceChange,
    handleSortChange,
    handleClearFilters,
    handlePageChange,
  }
}
