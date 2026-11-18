export function readSelectedCategories(searchParams) {
  const categoryParam = searchParams.get('category')
  return categoryParam
    ? categoryParam.split(',').map((categoryName) => decodeURIComponent(categoryName))
    : []
}

export function readSelectedBrands(searchParams) {
  const brandParam = searchParams.get('brand')
  return brandParam
    ? brandParam.split(',').map((b) => decodeURIComponent(b))
    : []
}

export function readCatalogFilterParams(searchParams, maxLimit) {
  const priceParam = searchParams.get('maxPrice')
  return {
    priceParam,
    maxPrice: priceParam ? Number(priceParam) : maxLimit,
    currentPage: Math.max(1, Number(searchParams.get('page') || 1)),
    sortBy: searchParams.get('sortBy') || 'popular',
  }
}

export function paramsWithoutPage(searchParams) {
  const next = { ...Object.fromEntries(searchParams.entries()) }
  delete next.page
  return next
}
