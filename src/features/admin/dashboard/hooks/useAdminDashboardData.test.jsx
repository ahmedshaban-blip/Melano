import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { useAdminDashboardData } from './useAdminDashboardData.js'
import { dashboardOverview } from '../services/dashboardService.js'
import { supabase } from '../../../../lib/supabaseClient.js'

vi.mock('../services/dashboardService.js', async (importOriginal) => ({
  ...await importOriginal(),
  dashboardOverview: vi.fn(),
  exportDashboardToExcel: vi.fn(),
}))

vi.mock('../../../availability/services/productAvailabilityService.js', () => ({
  fetchNewAvailabilityRequestCount: vi.fn().mockResolvedValue(0),
  subscribeToAvailabilityRequests: vi.fn().mockReturnValue({}),
  removeAvailabilityRequestChannel: vi.fn(),
}))

vi.mock('../../../../lib/supabaseClient.js', () => ({
  supabase: {
    from: vi.fn(),
    removeChannel: vi.fn(),
  },
}))

describe('useAdminDashboardData hook - Settings mapping', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    dashboardOverview.mockResolvedValue({
      metrics: { totalSales: 1000, totalOrders: 5 },
      chartData: [],
      spotlightProducts: [],
    })
  })

  it('maps partial settings responses while preserving existing default values', async () => {
    const mockIn = vi.fn().mockResolvedValue({
      data: [
        { key: 'shipping_fee', value: '80' },
        { key: 'payment_instapay_address', value: 'test@instapay' },
      ],
      error: null,
    })

    const mockSelect = vi.fn().mockReturnValue({ in: mockIn })
    supabase.from.mockReturnValue({ select: mockSelect })

    const { result } = renderHook(() => useAdminDashboardData())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    // Verify batched Supabase call was made with in() query
    expect(supabase.from).toHaveBeenCalledWith('settings')
    expect(mockSelect).toHaveBeenCalledWith('key, value')
    expect(mockIn).toHaveBeenCalledWith('key', expect.arrayContaining(['shipping_fee', 'cod_fee', 'customer_service_phone']))

    // Partial response updated values
    expect(result.current.shippingFeeInput).toBe('80')
    expect(result.current.instapayAddressInput).toBe('test@instapay')

    // Preserved default values for unreturned keys
    expect(result.current.codFeeInput).toBe('15')
    expect(result.current.phoneInput).toBe('01013857887')
    expect(result.current.freeShippingThresholdInput).toBe('250')
    expect(result.current.freeShippingActiveInput).toBe('true')
    expect(result.current.walletNumberInput).toBe('01013857887')
    expect(result.current.instapayPhoneInput).toBe('')
  })

  it('maps full settings responses correctly when all keys are present', async () => {
    const mockIn = vi.fn().mockResolvedValue({
      data: [
        { key: 'shipping_fee', value: '60' },
        { key: 'cod_fee', value: '20' },
        { key: 'customer_service_phone', value: '01234567890' },
        { key: 'free_shipping_threshold', value: '300' },
        { key: 'free_shipping_active', value: 'false' },
        { key: 'payment_wallet_number', value: '01111111111' },
        { key: 'payment_instapay_address', value: 'my@instapay' },
        { key: 'payment_instapay_phone', value: '01222222222' },
      ],
      error: null,
    })

    const mockSelect = vi.fn().mockReturnValue({ in: mockIn })
    supabase.from.mockReturnValue({ select: mockSelect })

    const { result } = renderHook(() => useAdminDashboardData())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.shippingFeeInput).toBe('60')
    expect(result.current.codFeeInput).toBe('20')
    expect(result.current.phoneInput).toBe('01234567890')
    expect(result.current.freeShippingThresholdInput).toBe('300')
    expect(result.current.freeShippingActiveInput).toBe('false')
    expect(result.current.walletNumberInput).toBe('01111111111')
    expect(result.current.instapayAddressInput).toBe('my@instapay')
    expect(result.current.instapayPhoneInput).toBe('01222222222')
  })

  it('handles dashboard load error properly', async () => {
    const mockIn = vi.fn().mockResolvedValue({
      data: null,
      error: new Error('Database connection error'),
    })

    const mockSelect = vi.fn().mockReturnValue({ in: mockIn })
    supabase.from.mockReturnValue({ select: mockSelect })

    const { result } = renderHook(() => useAdminDashboardData())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.dashboardError).toBe('Database connection error')
  })
})

describe('useAdminDashboardData hook - min_stock_level', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('alert', vi.fn())

    dashboardOverview.mockResolvedValue({
      metrics: { totalSales: 1000, totalOrders: 5 },
      chartData: [],
      spotlightProducts: [],
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('[AC-02][EC-04] defaults minStockLevelInput to 5 when absent and populates persisted value when present', async () => {
    const mockIn = vi.fn().mockResolvedValue({
      data: [{ key: 'min_stock_level', value: '12' }],
      error: null,
    })

    supabase.from.mockReturnValue({
      select: vi.fn().mockReturnValue({ in: mockIn }),
    })

    const { result } = renderHook(() => useAdminDashboardData())
    expect(result.current.minStockLevelInput).toBe('5')

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(mockIn).toHaveBeenCalledWith('key', expect.arrayContaining(['min_stock_level']))
    expect(result.current.minStockLevelInput).toBe('12')
  })

  it('[AC-03] handleSaveMinStockLevel upserts min_stock_level and triggers refreshKey increment', async () => {
    const mockIn = vi.fn().mockResolvedValue({ data: [], error: null })
    const mockUpsert = vi.fn().mockResolvedValue({ error: null })

    supabase.from.mockReturnValue({
      select: vi.fn().mockReturnValue({ in: mockIn }),
      upsert: mockUpsert,
    })

    const { result } = renderHook(() => useAdminDashboardData())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    const initialOverviewCalls = dashboardOverview.mock.calls.length

    act(() => {
      result.current.setMinStockLevelInput('9')
    })

    await act(async () => {
      await result.current.handleSaveMinStockLevel()
    })

    expect(mockUpsert).toHaveBeenCalledWith({ key: 'min_stock_level', value: '9' })
    expect(alert).toHaveBeenCalledWith('تم حفظ الحد الأدنى للمخزون بنجاح.')
    await waitFor(() => {
      expect(dashboardOverview.mock.calls.length).toBeGreaterThan(initialOverviewCalls)
    })
  })

  it('[EC-02] handleSaveMinStockLevel sets dashboardError and skips upsert on invalid input', async () => {
    const mockIn = vi.fn().mockResolvedValue({ data: [], error: null })
    const mockUpsert = vi.fn().mockResolvedValue({ error: null })

    supabase.from.mockReturnValue({
      select: vi.fn().mockReturnValue({ in: mockIn }),
      upsert: mockUpsert,
    })

    const { result } = renderHook(() => useAdminDashboardData())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.setMinStockLevelInput('0')
    })

    await act(async () => {
      await result.current.handleSaveMinStockLevel()
    })

    expect(mockUpsert).not.toHaveBeenCalled()
    expect(result.current.dashboardError).toBe('يرجى إدخال رقم صحيح أكبر من أو يساوي 1 للحد الأدنى للمخزون.')
  })
})
