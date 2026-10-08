export const INVENTORY_ITEMS_PER_PAGE = 10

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

export function getProductIds(products) {
  return products.map(p => p.id)
}

export function getOriginalPriceDisplay(originalPrice, originalPriceFormatted) {
  return originalPriceFormatted || (originalPrice ? `${originalPrice} ج.م` : '')
}

export function getPreviousDiscountPriceDisplay(previousDiscountPrice, previousDiscountPriceFormatted) {
  return previousDiscountPriceFormatted || (previousDiscountPrice ? `${previousDiscountPrice} ج.م` : '')
}

export function buildInventoryExportRows(products, formattedDate, formatCurrency) {
  const aoa = [
    ['ميلانو لمستحضرات التجميل الفاخرة - تقرير جرد المخزون التفصيلي'],
    [`تاريخ التصدير: ${formattedDate}`],
    []
  ]

  const headers = [
    'اسم المنتج',
    'العلامة التجارية',
    'الفئة',
    'السعر الفردي',
    'الخصم',
    'الكمية المتوفرة',
    'قيمة المخزون الكلية للمنتج',
    'الحالة'
  ]
  aoa.push(headers)

  let totalQty = 0
  let totalVal = 0

  products.forEach((prod) => {
    const qty = prod.quantity ?? 0
    const price = prod.priceRaw ?? 0
    const itemTotalValue = qty * price
    totalQty += qty
    totalVal += itemTotalValue

    aoa.push([
      prod.title,
      prod.brand || '-',
      prod.category || '-',
      formatCurrency(price),
      prod.discount || '-',
      `${qty} قطعة`,
      formatCurrency(itemTotalValue),
      prod.status
    ])
  })

  aoa.push([])
  aoa.push(['إجمالي قطع المخزون', '', '', '', '', '', `${totalQty} قطعة`, '', ''])
  aoa.push(['إجمالي قيمة المخزون الكلية', '', '', '', '', '', formatCurrency(totalVal), '', ''])

  return aoa
}

export function getInventoryExportColumnWidths(rows) {
  const colWidths = []

  rows.forEach((row, rIdx) => {
    row.forEach((val, cIdx) => {
      const valStr = String(val || '')
      let len = valStr.length
      if (rIdx < 3) len = 10
      const wch = Math.max(len + 4, 12)
      if (!colWidths[cIdx] || colWidths[cIdx] < wch) {
        colWidths[cIdx] = wch
      }
    })
  })

  return colWidths.map(w => ({ wch: w }))
}
