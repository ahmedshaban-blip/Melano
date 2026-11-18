export function getInventoryMetrics(products) {
  return {
    totalProductsCount: products.length,
    activeBrandsCount: new Set(products.map(p => p.brand).filter(Boolean)).size,
    lowStockCount: products.filter(p => p.status === 'مخزون منخفض').length,
    totalInventoryValue: products.reduce((sum, p) => sum + (p.priceRaw * p.quantity), 0),
  }
}

export function getInventoryOptions(products) {
  return {
    categoriesList: ['all', ...new Set(products.map(p => p.category).filter(Boolean))].sort(),
    brandsList: ['all', ...new Set(products.map(p => p.brand).filter(Boolean))].sort(),
  }
}

export function getProductIds(products) {
  return products.map(p => p.id)
}
