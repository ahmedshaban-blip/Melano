import { useEffect, useState, useCallback } from 'react'
import {
  deleteProduct,
  inventoryProductFromRow,
  productRows,
  formatCurrency,
  resetProductDiscount,
  reapplyProductDiscount,
  applyBulkDiscount,
  clearBulkDiscounts,
  updateProductDiscount,
} from '../../../../services/productService.js'

export function useInventoryData() {
  const [products, setProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [searchFocused, setSearchFocused] = useState(false)
  const [deletingProductId, setDeletingProductId] = useState(null)
  const [resettingProductId, setResettingProductId] = useState(null)

  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedBrand, setSelectedBrand] = useState('all')
  const [sortBy, setSortBy] = useState('none')
  const [isExporting, setIsExporting] = useState(false)

  const [isBulkDiscountOpen, setIsBulkDiscountOpen] = useState(false)
  const [isApplyingDiscount, setIsApplyingDiscount] = useState(false)

  const [quickDiscountProduct, setQuickDiscountProduct] = useState(null)
  const [isSavingQuickDiscount, setIsSavingQuickDiscount] = useState(false)

  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'تأكيد',
    confirmVariant: 'primary',
    icon: 'help_outline',
    isLoading: false,
    onConfirm: null
  })

  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const closeConfirmModal = () => {
    setConfirmModal(prev => ({ ...prev, isOpen: false, isLoading: false }))
  }

  const loadProducts = useCallback(async () => {
    try {
      const inventoryRows = await productRows()
      setProducts(inventoryRows.map(inventoryProductFromRow))
    } catch (productsLoadError) {
      setErrorMessage(productsLoadError.message || 'تعذر تحميل المنتجات من قاعدة البيانات.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let isMounted = true
    async function init() {
      try {
        const inventoryRows = await productRows()
        if (isMounted) {
          setProducts(inventoryRows.map(inventoryProductFromRow))
        }
      } catch (productsLoadError) {
        if (isMounted) {
          setErrorMessage(productsLoadError.message || 'تعذر تحميل المنتجات من قاعدة البيانات.')
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }
    init()
    return () => {
      isMounted = false
    }
  }, [])

  const [prevFilterParams, setPrevFilterParams] = useState({
    searchTerm,
    selectedCategory,
    selectedStatus,
    selectedBrand,
    sortBy,
  })

  if (
    prevFilterParams.searchTerm !== searchTerm ||
    prevFilterParams.selectedCategory !== selectedCategory ||
    prevFilterParams.selectedStatus !== selectedStatus ||
    prevFilterParams.selectedBrand !== selectedBrand ||
    prevFilterParams.sortBy !== sortBy
  ) {
    setPrevFilterParams({ searchTerm, selectedCategory, selectedStatus, selectedBrand, sortBy })
    setCurrentPage(1)
  }

  const totalProductsCount = products.length
  const activeBrandsCount = new Set(products.map(p => p.brand).filter(Boolean)).size
  const lowStockCount = products.filter(p => p.status === 'مخزون منخفض').length
  const totalInventoryValue = products.reduce((sum, p) => sum + (p.priceRaw * p.quantity), 0)

  const categoriesList = ['all', ...new Set(products.map(p => p.category).filter(Boolean))].sort()
  const brandsList = ['all', ...new Set(products.map(p => p.brand).filter(Boolean))].sort()

  const filteredProducts = products.filter((prod) => {
    const term = searchTerm.toLowerCase()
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

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-asc') return a.priceRaw - b.priceRaw
    if (sortBy === 'price-desc') return b.priceRaw - a.priceRaw
    if (sortBy === 'name-asc') return a.title.localeCompare(b.title, 'ar')
    return 0
  })

  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedProducts = sortedProducts.slice(startIndex, endIndex)

  const handleExport = async () => {
    setIsExporting(true)
    try {
      const XLSX = await import('xlsx')
      const formattedDate = new Intl.DateTimeFormat('ar-EG', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date())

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

      sortedProducts.forEach((prod) => {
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

      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.aoa_to_sheet(aoa)
      ws['!dir'] = 'rtl'

      const colWidths = []
      aoa.forEach((row, rIdx) => {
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
      ws['!cols'] = colWidths.map(w => ({ wch: w }))

      XLSX.utils.book_append_sheet(wb, ws, 'تقرير المخزون')

      if (!wb.Workbook) wb.Workbook = {}
      if (!wb.Workbook.Views) wb.Workbook.Views = [{}]
      wb.Workbook.Views[0].RTL = true

      XLSX.writeFile(wb, 'تقرير_المخزون_ميلانو.xlsx')
    } catch (err) {
      console.error('Error exporting inventory:', err)
      alert('حدث خطأ أثناء تصدير المخزون.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleResetFilters = () => {
    setSelectedCategory('all')
    setSelectedBrand('all')
    setSelectedStatus('all')
    setSortBy('none')
    setSearchTerm('')
  }

  const productDeleted = (id, name) => {
    setConfirmModal({
      isOpen: true,
      title: 'حذف المنتج',
      message: `هل أنت متأكد من حذف المنتج "${name}" نهائياً من المخزون؟`,
      confirmText: 'نعم، حذف المنتج',
      confirmVariant: 'danger',
      icon: 'delete',
      isLoading: false,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }))
        setDeletingProductId(id)
        try {
          await deleteProduct(id)
          setProducts(prev => prev.filter(p => p.id !== id))
        } catch (err) {
          alert(err.message || 'تعذر حذف المنتج.')
        } finally {
          setDeletingProductId(null)
          closeConfirmModal()
        }
      }
    })
  }

  const handleResetProductDiscount = (id, title, originalPrice, originalPriceFormatted, priceRaw) => {
    const displayPrice = originalPriceFormatted || (originalPrice ? `${originalPrice} ج.م` : '')
    setConfirmModal({
      isOpen: true,
      title: 'إلغاء الخصم للمنتج',
      message: `هل أنت متأكد من إلغاء الخصم عن المنتج "${title}" وإعادة سعره الأصلي${displayPrice ? ` (${displayPrice})` : ''}؟`,
      confirmText: 'نعم، استرجاع السعر الأصلي',
      confirmVariant: 'primary',
      icon: 'restart_alt',
      isLoading: false,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }))
        setResettingProductId(id)
        try {
          await resetProductDiscount(id, originalPrice, priceRaw)
          await loadProducts()
        } catch (err) {
          alert(err.message || 'تعذر إلغاء الخصم عن المنتج.')
        } finally {
          setResettingProductId(null)
          closeConfirmModal()
        }
      }
    })
  }

  const handleReapplyProductDiscount = (id, title, previousDiscountPrice, previousDiscountPriceFormatted, currentPriceFormatted, priceRaw) => {
    const displayPrevPrice = previousDiscountPriceFormatted || (previousDiscountPrice ? `${previousDiscountPrice} ج.م` : '')
    setConfirmModal({
      isOpen: true,
      title: 'إعادة تطبيق الخصم السابق',
      message: `هل أنت متأكد من إعادة تطبيق الخصم السابق على المنتج "${title}" ليصبح السعر ${displayPrevPrice} بدلاً من ${currentPriceFormatted || priceRaw}؟`,
      confirmText: 'نعم، إعادة الخصم',
      confirmVariant: 'primary',
      icon: 'redo',
      isLoading: false,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }))
        setResettingProductId(id)
        try {
          await reapplyProductDiscount(id, previousDiscountPrice, priceRaw)
          await loadProducts()
        } catch (err) {
          alert(err.message || 'تعذر إعادة تطبيق الخصم للمنتج.')
        } finally {
          setResettingProductId(null)
          closeConfirmModal()
        }
      }
    })
  }

  const handleApplyBulkDiscount = async (percentage) => {
    const targetIds = sortedProducts.map(p => p.id)
    if (targetIds.length === 0) {
      alert('لا توجد منتجات مطابقة لتطبيق الخصم عليها.')
      return
    }

    setIsApplyingDiscount(true)
    try {
      await applyBulkDiscount(targetIds, percentage)
      await loadProducts()
      setIsBulkDiscountOpen(false)
    } catch (err) {
      alert(err.message || 'حدث خطأ أثناء تطبيق التخفيض الموحد.')
    } finally {
      setIsApplyingDiscount(false)
    }
  }

  const handleClearBulkDiscounts = () => {
    const targetIds = sortedProducts.map(p => p.id)
    if (targetIds.length === 0) {
      alert('لا توجد منتجات مطابقة لإلغاء الخصومات عنها.')
      return
    }

    setConfirmModal({
      isOpen: true,
      title: 'إلغاء جميع الخصومات',
      message: `هل أنت متأكد من إلغاء الخصومات عن جميع المنتجات المعروضة (${targetIds.length} منتج) وإرجاعها لأسعارها الأصلية؟`,
      confirmText: 'نعم، إلغاء الخصومات الجماعية',
      confirmVariant: 'warning',
      icon: 'restart_alt',
      isLoading: false,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }))
        setIsApplyingDiscount(true)
        try {
          await clearBulkDiscounts(targetIds)
          await loadProducts()
          setIsBulkDiscountOpen(false)
        } catch (err) {
          alert(err.message || 'حدث خطأ أثناء إلغاء الخصومات.')
        } finally {
          setIsApplyingDiscount(false)
          closeConfirmModal()
        }
      }
    })
  }

  const handleSaveQuickDiscount = async (productId, newPrice, originalPrice) => {
    setIsSavingQuickDiscount(true)
    try {
      await updateProductDiscount(productId, newPrice, originalPrice)
      await loadProducts()
      setQuickDiscountProduct(null)
    } catch (err) {
      alert(err.message || 'حدث خطأ أثناء حفظ الخصم.')
    } finally {
      setIsSavingQuickDiscount(false)
    }
  }

  return {
    products,
    isLoading,
    errorMessage,
    searchTerm,
    setSearchTerm,
    searchFocused,
    setSearchFocused,
    deletingProductId,
    resettingProductId,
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
    isExporting,
    isBulkDiscountOpen,
    setIsBulkDiscountOpen,
    isApplyingDiscount,
    quickDiscountProduct,
    setQuickDiscountProduct,
    isSavingQuickDiscount,
    confirmModal,
    closeConfirmModal,
    currentPage,
    setCurrentPage,
    totalProductsCount,
    activeBrandsCount,
    lowStockCount,
    totalInventoryValue,
    categoriesList,
    brandsList,
    filteredProducts,
    sortedProducts,
    totalPages,
    paginatedProducts,
    handleExport,
    handleResetFilters,
    productDeleted,
    handleResetProductDiscount,
    handleReapplyProductDiscount,
    handleApplyBulkDiscount,
    handleClearBulkDiscounts,
    handleSaveQuickDiscount,
  }
}
