export function filterCatalogProducts(products, selectedCategories, selectedBrands, maxPrice) {
  return products.filter((p) => {
    const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(p.category)
    const matchesBrand = selectedBrands.length === 0 || selectedBrands.includes(p.brand)
    const matchesPrice = Number(p.price) <= maxPrice
    return matchesCategory && matchesBrand && matchesPrice
  })
}

export function sortCatalogProducts(filteredProducts, sortBy) {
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
}
