import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { useOrdersData } from './useOrdersData.js'
import { orderRows } from '../../../../services/orderService.js'

vi.mock('../../../../services/orderService.js', () => ({
  orderRows: vi.fn(),
  orderFromRow: vi.fn((row) => ({
    id: row.order_number || row.id,
    rowId: row.id,
    client: 'عميل اختبار',
    status: row.status || 'new',
    total: '150 ج.م',
    totalRaw: 150,
  })),
  orderStatusLabels: { new: 'جديد' },
  updateOrderStatus: vi.fn(),
}))

const mockOrders = [
  { id: 'ord-100', order_number: '100', status: 'new' },
  { id: 'ord-200', order_number: '200', status: 'processing' },
]

describe('useOrdersData', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    orderRows.mockResolvedValue(mockOrders)
  })

  it('loads orders and auto-opens order drawer if orderId query param matches', async () => {
    const wrapper = ({ children }) => (
      <MemoryRouter initialEntries={['/admin/orders?orderId=ord-200']}>
        {children}
      </MemoryRouter>
    )

    const { result } = renderHook(() => useOrdersData(), { wrapper })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.orders.length).toBe(2)
    expect(result.current.isDrawerOpen).toBe(true)
    expect(result.current.selectedOrder?.rowId).toBe('ord-200')
  })

  it('clears drawer state when setIsDrawerOpen(false) is called', async () => {
    const wrapper = ({ children }) => (
      <MemoryRouter initialEntries={['/admin/orders?orderId=ord-100']}>
        {children}
      </MemoryRouter>
    )

    const { result } = renderHook(() => useOrdersData(), { wrapper })

    await waitFor(() => {
      expect(result.current.isDrawerOpen).toBe(true)
    })

    act(() => {
      result.current.setIsDrawerOpen(false)
    })

    expect(result.current.isDrawerOpen).toBe(false)
  })
})
