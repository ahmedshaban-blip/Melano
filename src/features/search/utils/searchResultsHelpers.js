export const FALLBACK_POPULAR_TAGS = ['أحمر شفاه', 'سيروم', 'مرطب', 'غسول', 'كحل', 'بودرة']

export function applyFilters(products, { categories, brands, maxPrice, availability }) {
  return products.filter((product) => {
    const matchesCategory = categories.length === 0 || categories.includes(product.category)
    const matchesBrand = brands.length === 0 || brands.includes(product.brand)
    const matchesPrice = !maxPrice || Number(product.price) <= maxPrice
    const isInStock = Number(product.quantity ?? 0) > 0
    const matchesAvailability = availability === 'in-stock'
      ? isInStock
      : availability === 'out-of-stock'
        ? !isInStock
        : true

    return matchesCategory && matchesBrand && matchesPrice && matchesAvailability
  })
}

export function updateSearchParams(searchParams, setSearchParams, updates) {
  const next = new URLSearchParams(searchParams)
  Object.entries(updates).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') {
      next.delete(key)
    } else {
      next.set(key, value)
    }
  })
  setSearchParams(next)
}
