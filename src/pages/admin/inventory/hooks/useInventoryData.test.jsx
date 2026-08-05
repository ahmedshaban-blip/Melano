import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { useInventoryData } from './useInventoryData.js'
import { productRows, inventoryProductFromRow } from '../../../../services/productService.js'

vi.mock('../../../../services/productService.js', () => ({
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
})
