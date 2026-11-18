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
