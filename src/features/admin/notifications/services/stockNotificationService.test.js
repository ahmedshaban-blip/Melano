import { describe, expect, it, vi, beforeEach } from 'vitest'
import { buildStockNotifications } from './stockNotificationBuilder.js'
import { DEFAULT_MIN_STOCK, fetchStockNotifications } from './stockNotificationService.js'
import { supabase } from '../../../../lib/supabaseClient.js'

vi.mock('../../../../lib/supabaseClient.js', () => ({
  supabase: {
    from: vi.fn(),
  },
}))

describe('buildStockNotifications', () => {
  it('[AC-04][EC-05] classifies out_of_stock, low_stock using storeMinStockLevel and per-product override, and skips inactive products', () => {
    const products = [
      { id: '1', title: 'سيروم', brand: 'Melano', status: 'نشط', quantity: 0, image_urls: [] },
      { id: '2', title: 'كريم', brand: 'Melano', status: 'نشط', quantity: 7, image_urls: [] },
      { id: '3', title: 'غسول', brand: 'Melano', status: 'نشط', quantity: 9, min_stock_level: 10, image_urls: [] },
      { id: '4', title: 'تونر', brand: 'Melano', status: 'نشط', quantity: 6, min_stock_level: 3, image_urls: [] },
      { id: '5', title: 'مخفي', brand: 'Melano', status: 'غير نشط', quantity: 1, image_urls: [] },
    ]

    const res = buildStockNotifications(products, 8)

    expect(res.outOfStockCount).toBe(1)
    expect(res.lowStockCount).toBe(2)
    expect(res.totalAlerts).toBe(3)

    expect(res.notifications[0]).toMatchObject({
      productId: '1',
      type: 'out_of_stock',
      severity: 'danger',
      quantity: 0,
    })
    expect(res.notifications[1]).toMatchObject({
      productId: '2',
      type: 'low_stock',
      severity: 'warning',
      minLevel: 8,
    })
    expect(res.notifications[1].message).toContain('الحد الأدنى: 8')
    expect(res.notifications[2]).toMatchObject({
      productId: '3',
      type: 'low_stock',
      minLevel: 10,
    })
  })
})

describe('fetchStockNotifications', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  function mockSupabaseQueries({ productsRes, settingRes }) {
    supabase.from.mockImplementation((table) => {
      if (table === 'products') {
        return {
          select: () => ({
            order: vi.fn().mockResolvedValue(productsRes),
          }),
        }
      }
      if (table === 'settings') {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: vi.fn().mockResolvedValue(settingRes),
            }),
          }),
        }
      }
      throw new Error(`Unexpected table: ${table}`)
    })
  }

  it('[AC-04] uses persisted min_stock_level from settings table', async () => {
    mockSupabaseQueries({
      productsRes: {
        data: [{ id: 'p1', title: 'كريم ليلي', brand: 'Melano', status: 'نشط', quantity: 9, image_urls: [] }],
        error: null,
      },
      settingRes: { data: { value: '10' }, error: null },
    })

    const res = await fetchStockNotifications()

    expect(res.lowStockCount).toBe(1)
    expect(res.notifications[0].minLevel).toBe(10)
    expect(res.notifications[0].message).toContain('الحد الأدنى: 10')
  })

  it('[EC-04][EC-01] falls back to DEFAULT_MIN_STOCK (5) when settings row is missing or errors', async () => {
    mockSupabaseQueries({
      productsRes: {
        data: [
          { id: 'p1', title: 'منتج 1', brand: 'Melano', status: 'نشط', quantity: 5, image_urls: [] },
          { id: 'p2', title: 'منتج 2', brand: 'Melano', status: 'نشط', quantity: 6, image_urls: [] },
        ],
        error: null,
      },
      settingRes: { data: null, error: { message: 'settings read error' } },
    })

    const res = await fetchStockNotifications()

    expect(DEFAULT_MIN_STOCK).toBe(5)
    expect(res.lowStockCount).toBe(1)
    expect(res.notifications[0].productId).toBe('p1')
    expect(res.notifications[0].minLevel).toBe(5)
  })

  it('[EC-01] returns empty alerts when products query fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    mockSupabaseQueries({
      productsRes: { data: null, error: { message: 'network timeout' } },
      settingRes: { data: { value: '5' }, error: null },
    })

    const res = await fetchStockNotifications()

    expect(res).toEqual({ notifications: [], outOfStockCount: 0, lowStockCount: 0, totalAlerts: 0 })
  })
})
