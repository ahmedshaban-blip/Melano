import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useInventoryData } from './useInventoryData.js'
import { deleteProduct, productRows } from '../../../catalog/index.js'

vi.mock('../../../catalog/services/productService.js', () => ({
  productRows: vi.fn(),
  inventoryProductFromRow: vi.fn((row) => ({
    id: row.id,
    title: row.title,
    category: row.category,
    brand: row.brand,
    price: `${row.price} ج.م`,
    priceRaw: row.price,
    quantity: row.quantity,
    status: row.status || 'متوفر',
  })),
  formatCurrency: (val) => `${val} ج.م`,
  deleteProduct: vi.fn(),
  resetProductDiscount: vi.fn(),
  reapplyProductDiscount: vi.fn(),
  applyBulkDiscount: vi.fn(),
  clearBulkDiscounts: vi.fn(),
  updateProductDiscount: vi.fn(),
}))

describe('useInventoryData hook - Effect & Pagination Refactoring', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    productRows.mockResolvedValue([
      { id: '1', title: 'سيروم الهيالورونيك', category: 'العناية بالبشرة', brand: 'ميلانو', price: 250, quantity: 15, status: 'متوفر' },
      { id: '2', title: 'كريم الليل الترطيبي', category: 'العناية بالبشرة', brand: 'ميلانو', price: 350, quantity: 8, status: 'مخزون منخفض' },
    ])
  })

  it('loads products asynchronously on mount without effect errors', async () => {
    const { result } = renderHook(() => useInventoryData())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(productRows).toHaveBeenCalledTimes(1)
    expect(result.current.products).toHaveLength(2)
  })

  it('exposes the full admin surface after splitting into composed hooks', async () => {
    const { result } = renderHook(() => useInventoryData())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    // The hook is composed from useInventoryProducts + useInventoryExport +
    // useInventoryDiscounts and a `...discounts` spread, so guard the surface
    // the inventory UI reads rather than trusting the spread to stay aligned.
    expect(Object.keys(result.current).sort()).toEqual([
      'activeBrandsCount',
      'brandsList',
      'categoriesList',
      'closeConfirmModal',
      'confirmModal',
      'currentPage',
      'deletingProductId',
      'errorMessage',
      'filteredProducts',
      'handleApplyBulkDiscount',
      'handleClearBulkDiscounts',
      'handleExport',
      'handleReapplyProductDiscount',
      'handleResetFilters',
      'handleResetProductDiscount',
      'handleSaveQuickDiscount',
      'isApplyingDiscount',
      'isBulkDiscountOpen',
      'isExporting',
      'isFilterOpen',
      'isLoading',
      'isSavingQuickDiscount',
      'lowStockCount',
      'paginatedProducts',
      'productDeleted',
      'products',
      'quickDiscountProduct',
      'resettingProductId',
      'searchFocused',
      'searchTerm',
      'selectedBrand',
      'selectedCategory',
      'selectedStatus',
      'setCurrentPage',
      'setIsBulkDiscountOpen',
      'setIsFilterOpen',
      'setQuickDiscountProduct',
      'setSearchFocused',
      'setSearchTerm',
      'setSelectedBrand',
      'setSelectedCategory',
      'setSelectedStatus',
      'setSortBy',
      'sortBy',
      'sortedProducts',
      'totalInventoryValue',
      'totalPages',
      'totalProductsCount',
    ])
  })

  it('resets currentPage to 1 when filter parameters change during render', async () => {
    const { result } = renderHook(() => useInventoryData())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    // Manually set page to 3
    act(() => {
      result.current.setCurrentPage(3)
    })
    expect(result.current.currentPage).toBe(3)

    // Changing search term should trigger render-time reset of currentPage to 1
    act(() => {
      result.current.setSearchTerm('سيروم')
    })
    expect(result.current.currentPage).toBe(1)
  })

  it('drops the row from the table only after the delete mutation resolves', async () => {
    const { result } = renderHook(() => useInventoryData())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    let resolveDelete
    deleteProduct.mockImplementationOnce(() => new Promise((resolve) => {
      resolveDelete = resolve
    }))

    act(() => {
      result.current.productDeleted('1', 'سيروم الهيالورونيك')
    })

    // The row must stay visible while the request is still in flight.
    expect(result.current.products).toHaveLength(2)
    expect(result.current.confirmModal.isLoading).toBe(false)

    let confirmPromise
    act(() => {
      confirmPromise = result.current.confirmModal.onConfirm()
    })

    await waitFor(() => {
      expect(deleteProduct).toHaveBeenCalledWith('1')
    })
    expect(result.current.deletingProductId).toBe('1')
    expect(result.current.products).toHaveLength(2)

    await act(async () => {
      resolveDelete()
      await confirmPromise
    })

    expect(result.current.products.map(p => p.id)).toEqual(['2'])
    expect(result.current.confirmModal.isOpen).toBe(false)
    expect(result.current.deletingProductId).toBe(null)
  })

  it('keeps the row and surfaces the failure when the delete is rejected', async () => {
    const { result } = renderHook(() => useInventoryData())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    deleteProduct.mockRejectedValueOnce(new Error('لم يتم حذف المنتج. تحقّق من صلاحياتك.'))

    const errorSpy = vi.spyOn(globalThis, 'alert').mockImplementation(() => {})
    act(() => {
      result.current.productDeleted('2', 'كريم الليل الترطيبي')
    })

    await act(async () => {
      await result.current.confirmModal.onConfirm()
    })

    expect(errorSpy).toHaveBeenCalledWith('لم يتم حذف المنتج. تحقّق من صلاحياتك.')
    expect(result.current.products).toHaveLength(2)
    errorSpy.mockRestore()
  })
})
