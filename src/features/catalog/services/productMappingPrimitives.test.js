import { describe, expect, it } from 'vitest'
import { DEFAULT_MIN_STOCK, parseMinStockLevel, productStatus } from './productMappingPrimitives.js'
import { dashboardProductFromRow } from './dashboardProductMapper.js'
import { inventoryProductFromRow } from './inventoryProductMapper.js'

describe('parseMinStockLevel', () => {
  it('[AC-02][EC-04] returns fallback for null, undefined, empty, zero, negative, decimal, and non-numeric values', () => {
    expect(DEFAULT_MIN_STOCK).toBe(5)
    expect(parseMinStockLevel(null)).toBe(5)
    expect(parseMinStockLevel(undefined)).toBe(5)
    expect(parseMinStockLevel('')).toBe(5)
    expect(parseMinStockLevel('   ')).toBe(5)
    expect(parseMinStockLevel('0')).toBe(5)
    expect(parseMinStockLevel(0)).toBe(5)
    expect(parseMinStockLevel('-3')).toBe(5)
    expect(parseMinStockLevel('2.5')).toBe(5)
    expect(parseMinStockLevel('abc')).toBe(5)
    expect(parseMinStockLevel('0', 8)).toBe(8)
  })

  it('[AC-02] returns parsed positive integer for valid inputs', () => {
    expect(parseMinStockLevel('1')).toBe(1)
    expect(parseMinStockLevel(' 12 ')).toBe(12)
    expect(parseMinStockLevel(7)).toBe(7)
  })
})

describe('productStatus', () => {
  it('[EC-05] always returns نفد من المخزون when quantity is 0 regardless of min_stock_level', () => {
    expect(productStatus({ quantity: 0, min_stock_level: 10 }, 20)).toBe('نفد من المخزون')
    expect(productStatus({ quantity: 0 }, 1)).toBe('نفد من المخزون')
  })

  it('[AC-05] evaluates low stock against storeMinStockLevel when product override is absent', () => {
    expect(productStatus({ quantity: 8 }, 8)).toBe('مخزون منخفض')
    expect(productStatus({ quantity: 9 }, 8)).toBe('متوفر')
  })

  it('[AC-05][EC-04] prioritizes per-product min_stock_level override and falls back to DEFAULT_MIN_STOCK', () => {
    expect(productStatus({ quantity: 4, min_stock_level: 3 }, 10)).toBe('متوفر')
    expect(productStatus({ quantity: 3, min_stock_level: 3 }, 10)).toBe('مخزون منخفض')
    expect(productStatus({ quantity: 5 })).toBe('مخزون منخفض')
    expect(productStatus({ quantity: 6 })).toBe('متوفر')
  })
})

describe('dashboardProductFromRow & inventoryProductFromRow', () => {
  const baseRow = {
    id: 'prod-1',
    title: 'سيروم فيتامين سي',
    price: 250,
    original_price: null,
    previous_discounted_price: null,
    brand: 'Melano',
    category: 'عناية',
    status: 'نشط',
    quantity: 7,
    image_urls: ['https://example.com/img.webp'],
    created_at: '2026-11-01T00:00:00Z',
  }

  it('[AC-05] dashboardProductFromRow applies storeMinStockLevel to status, statusClass, and actionText', () => {
    const low = dashboardProductFromRow(baseRow, 10)
    expect(low.status).toBe('مخزون منخفض')
    expect(low.statusClass).toBe('status-low')
    expect(low.actionText).toBe('إعادة طلب المخزون')

    const available = dashboardProductFromRow(baseRow, 5)
    expect(available.status).toBe('متوفر')
    expect(available.statusClass).toBe('status-available')
    expect(available.actionText).toBe('مستويات المخزون')
  })

  it('[AC-05] inventoryProductFromRow applies storeMinStockLevel to status', () => {
    expect(inventoryProductFromRow(baseRow, 10).status).toBe('مخزون منخفض')
    expect(inventoryProductFromRow(baseRow, 5).status).toBe('متوفر')
  })

  it('[AC-01][AC-02] null per-product threshold inherits the store level; an explicit value overrides it', () => {
    const inherited = { ...baseRow, quantity: 9, min_stock_level: null }
    expect(inventoryProductFromRow(inherited, 10).status).toBe('مخزون منخفض')

    const explicit = { ...baseRow, quantity: 9, min_stock_level: 3 }
    expect(inventoryProductFromRow(explicit, 10).status).toBe('متوفر')
  })
})
