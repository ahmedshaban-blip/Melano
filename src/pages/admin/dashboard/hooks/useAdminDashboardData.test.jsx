import { describe, expect, it, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useAdminDashboardData } from './useAdminDashboardData.js'
import { dashboardOverview } from '../../../../services/dashboardService.js'
import { supabase } from '../../../../lib/supabaseClient.js'
import { fetchNewAvailabilityRequestCount, subscribeToAvailabilityRequests } from '../../../../services/productAvailabilityService.js'

vi.mock('../../../../services/dashboardService.js', () => ({
  dashboardOverview: vi.fn(),
  exportDashboardToExcel: vi.fn(),
}))

vi.mock('../../../../services/productAvailabilityService.js', () => ({
  fetchNewAvailabilityRequestCount: vi.fn().mockResolvedValue(0),
  subscribeToAvailabilityRequests: vi.fn().mockReturnValue({}),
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
