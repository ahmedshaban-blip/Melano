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
  buildClearBulkDiscountsConfirm,
  buildDeleteProductConfirm,
  buildInventoryExportRows,
  buildReapplyDiscountConfirm,
  buildResetDiscountConfirm,
  createFilterParams,
  createInitialConfirmModalState,
  didFilterParamsChange,
  filterProducts,
  formatInventoryExportTimestamp,
  getInventoryExportColumnWidths,
  getInventoryLoadErrorMessage,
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

  const [confirmModal, setConfirmModal] = useState(createInitialConfirmModalState)

  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = INVENTORY_ITEMS_PER_PAGE

  const closeConfirmModal = () => {
    setConfirmModal(prev => ({ ...prev, isOpen: false, isLoading: false }))
  }

  const fetchInventoryProducts = useCallback(async () => {
    const inventoryRows = await productRows()
    return inventoryRows.map(inventoryProductFromRow)
  }, [])

  const loadProducts = useCallback(async () => {
    try {
      setProducts(await fetchInventoryProducts())
    } catch (productsLoadError) {
      setErrorMessage(getInventoryLoadErrorMessage(productsLoadError))
    } finally {
      setIsLoading(false)
    }
  }, [fetchInventoryProducts])

  useEffect(() => {
    let isMounted = true
    async function init() {
      try {
        const inventoryProducts = await fetchInventoryProducts()
        if (isMounted) {
          setProducts(inventoryProducts)
        }
      } catch (productsLoadError) {
        if (isMounted) {
          setErrorMessage(getInventoryLoadErrorMessage(productsLoadError))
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
  }, [fetchInventoryProducts])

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
      const formattedDate = formatInventoryExportTimestamp()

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
      ...buildDeleteProductConfirm({ name }),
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
      ...buildResetDiscountConfirm({ title, displayPrice }),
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
      ...buildReapplyDiscountConfirm({ title, displayPrevPrice, currentPriceFormatted, priceRaw }),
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
      ...buildClearBulkDiscountsConfirm({ targetCount: targetIds.length }),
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
