import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fetchAnalyticsOverview } from './analyticsService.js'
import { supabase } from '../../../../lib/supabaseClient.js'

vi.mock('../../../../lib/supabaseClient.js', () => {
  return {
    supabase: {
      from: vi.fn(),
    },
  }
})

describe('analyticsService - fetchAnalyticsOverview', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('calculates newCustomers metric for the period filter correctly', async () => {
    const mockProducts = [{ id: 'p1', title: 'كريم مرطب', category: 'عناية بالبشرة', price: 150, brand: 'ميلانو' }]
    
    const now = new Date()
    const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString()
    const tenDaysAgo = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString()
    
    const mockCustomers = [
      { id: 'c1', loyalty_tier: 'ذهبى', created_at: threeDaysAgo },
      { id: 'c2', loyalty_tier: null, created_at: threeDaysAgo },
      { id: 'c3', loyalty_tier: 'فضى', created_at: tenDaysAgo },
    ]

    const mockOrders = [
      { id: 'o1', placed_at: threeDaysAgo, created_at: threeDaysAgo, total_amount: 300, status: 'completed', customers: mockCustomers[0] }
    ]

    const mockOrderItems = [
      { id: 'oi1', order_id: 'o1', product_id: 'p1', product_name: 'كريم مرطب', unit_price: 150, quantity: 2 }
    ]

    supabase.from.mockImplementation((table) => {
      if (table === 'products') {
        return {
          select: () => ({
            order: () => Promise.resolve({ data: mockProducts, error: null })
          })
        }
      }
      if (table === 'customers') {
        return {
          select: () => ({
            order: () => ({
              gte: () => ({
                lte: () => Promise.resolve({
                  data: mockCustomers.filter(c => c.created_at === threeDaysAgo),
                  error: null
                })
              })
            })
          })
        }
      }
      if (table === 'orders') {
        return {
          select: () => ({
            order: () => ({
              gte: () => ({
                lte: () => Promise.resolve({ data: mockOrders, error: null })
              })
            })
          })
        }
      }
      if (table === 'wishlist_items') {
        return {
          select: () => ({
            gte: () => ({
              lte: () => Promise.resolve({ data: [], error: null })
            })
          })
        }
      }
      if (table === 'order_items') {
        return {
          select: () => ({
            in: () => Promise.resolve({ data: mockOrderItems, error: null })
          })
        }
      }
      return {
        select: () => Promise.resolve({ data: [], error: null })
      }
    })

    const result = await fetchAnalyticsOverview('7-days')

    expect(result.metrics).toBeDefined()
    expect(result.metrics.newCustomers).toBe(2)
    expect(result.metrics.totalOrders).toBe(1)
    expect(result.metrics.totalSales).toBe(300)
  })

  it('shows the live catalogue image for best sellers whose line item has no snapshot', async () => {
    // Line items written before the image snapshot existed carry no image_url,
    // so the best-seller row has to fall back to products.image_urls.
    const now = new Date()
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString()

    const mockProducts = [
      { id: 'p1', title: 'كريم مرطب', category: 'عناية بالبشرة', price: 150, brand: 'ميلانو', image_urls: ['https://cdn.test/serum-main.jpg'] },
    ]
    const mockOrders = [
      { id: 'o1', placed_at: twoDaysAgo, created_at: twoDaysAgo, total_amount: 300, status: 'completed', customers: { id: 'c1' } },
    ]
    const mockOrderItems = [
      { id: 'oi1', order_id: 'o1', product_id: 'p1', product_name: 'كريم مرطب', unit_price: 150, quantity: 2 },
    ]

    supabase.from.mockImplementation((table) => {
      if (table === 'products') {
        return { select: () => ({ order: () => Promise.resolve({ data: mockProducts, error: null }) }) }
      }
      if (table === 'orders') {
        return {
          select: () => ({
            order: () => ({
              gte: () => ({ lte: () => Promise.resolve({ data: mockOrders, error: null }) }),
            }),
          }),
        }
      }
      if (table === 'customers') {
        return {
          select: () => ({
            order: () => ({
              gte: () => ({ lte: () => Promise.resolve({ data: [], error: null }) }),
            }),
          }),
        }
      }
      if (table === 'wishlist_items') {
        return {
          select: () => ({
            gte: () => ({ lte: () => Promise.resolve({ data: [], error: null }) }),
          }),
        }
      }
      if (table === 'order_items') {
        return { select: () => ({ in: () => Promise.resolve({ data: mockOrderItems, error: null }) }) }
      }
      return { select: () => Promise.resolve({ data: [], error: null }) }
    })

    const result = await fetchAnalyticsOverview('7-days')

    expect(result.topProducts).toHaveLength(1)
    expect(result.topProducts[0].imageUrl).toBe('https://cdn.test/serum-main.jpg')
  })
})
