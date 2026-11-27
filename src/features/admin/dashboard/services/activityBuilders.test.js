import { describe, expect, it } from 'vitest'
import { lowStockActivities } from './activityBuilders.js'

describe('lowStockActivities', () => {
  const products = [
    { id: 'p1', title: 'منتج 1', quantity: 3, updated_at: '2026-11-20T10:00:00Z' },
    { id: 'p2', title: 'منتج 2', quantity: 8, updated_at: '2026-11-20T11:00:00Z' },
    { id: 'p3', title: 'منتج 3', quantity: 9, updated_at: '2026-11-20T12:00:00Z' },
    { id: 'p4', title: 'منتج 4', quantity: 4, min_stock_level: 2, updated_at: '2026-11-20T13:00:00Z' },
  ]

  it('[AC-05] filters low-stock products using storeMinStockLevel and per-product override', () => {
    const result = lowStockActivities(products, 20, 8)
    expect(result.map((item) => item.id)).toEqual([
      expect.stringContaining('stock-p1-'),
      expect.stringContaining('stock-p2-'),
    ])
  })

  it('[EC-04] falls back to DEFAULT_MIN_STOCK (5) when storeMinStockLevel is omitted', () => {
    const result = lowStockActivities(products)
    expect(result.map((item) => item.id)).toEqual([expect.stringContaining('stock-p1-')])
  })
})
