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
} from '../../../catalog/index.js'
import {
  INVENTORY_ITEMS_PER_PAGE,
  buildInventoryExportRows,
  createFilterParams,
  didFilterParamsChange,
  filterProducts,
  getInventoryExportColumnWidths,
  getInventoryMetrics,
  getInventoryOptions,
  getOriginalPriceDisplay,
  getPreviousDiscountPriceDisplay,
  getProductIds,
  paginateProducts,
  sortProducts,
} from './inventoryDataTransforms.js'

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
  const itemsPerPage = INVENTORY_ITEMS_PER_PAGE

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
  const filterParams = createFilterParams({ searchTerm, selectedCategory, selectedStatus, selectedBrand, sortBy })

  if (didFilterParamsChange(prevFilterParams, filterParams)) {
    setPrevFilterParams(filterParams)
    setCurrentPage(1)
  }

  const {
    totalProductsCount,
    activeBrandsCount,
    lowStockCount,
    totalInventoryValue,
  } = getInventoryMetrics(products)

  const { categoriesList, brandsList } = getInventoryOptions(products)

  const filteredProducts = filterProducts(products, filterParams)
  const sortedProducts = sortProducts(filteredProducts, sortBy)
  const { totalPages, paginatedProducts } = paginateProducts(sortedProducts, currentPage, itemsPerPage)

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

      const aoa = buildInventoryExportRows(sortedProducts, formattedDate, formatCurrency)

      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.aoa_to_sheet(aoa)
      ws['!dir'] = 'rtl'

      ws['!cols'] = getInventoryExportColumnWidths(aoa)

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
    const displayPrice = getOriginalPriceDisplay(originalPrice, originalPriceFormatted)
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
    const displayPrevPrice = getPreviousDiscountPriceDisplay(previousDiscountPrice, previousDiscountPriceFormatted)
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
    const targetIds = getProductIds(sortedProducts)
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
    const targetIds = getProductIds(sortedProducts)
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
