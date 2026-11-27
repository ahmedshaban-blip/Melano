import { describe, expect, it } from 'vitest'
import { productInsertPayload, productPayload } from './productPayloads.js'
import { productFormFromRow } from './productFormMapper.js'

const baseForm = {
  title: 'سيروم',
  category: 'العناية بالبشرة',
  brand: 'Melano',
  description: 'وصف',
  price: '250',
  originalPrice: '',
  quantity: '10',
  collection: 'مجموعة الصيف',
  status: 'نشط',
  tags: [],
  imageUrls: ['https://example.com/img.webp'],
}

describe('min_stock_level inheritance contract', () => {
  it('[AC-03][EC-02] stores null (inherit) when the form value is empty or invalid', () => {
    expect(productInsertPayload({ ...baseForm, minStockLevel: '' }, 'user-1').min_stock_level).toBeNull()
    expect(productInsertPayload({ ...baseForm, minStockLevel: '   ' }, 'user-1').min_stock_level).toBeNull()
    expect(productInsertPayload({ ...baseForm, minStockLevel: undefined }, 'user-1').min_stock_level).toBeNull()
    expect(productPayload({ ...baseForm, minStockLevel: '0' }).min_stock_level).toBeNull()
    expect(productPayload({ ...baseForm, minStockLevel: '2.5' }).min_stock_level).toBeNull()
    expect(productPayload({ ...baseForm, minStockLevel: 'abc' }).min_stock_level).toBeNull()
  })

  it('[AC-05] stores the exact integer when an explicit value is entered', () => {
    expect(productInsertPayload({ ...baseForm, minStockLevel: '9' }, 'user-1').min_stock_level).toBe(9)
    expect(productPayload({ ...baseForm, minStockLevel: 12 }).min_stock_level).toBe(12)
  })

  it('[AC-04] productFormFromRow returns empty string when the product has no own threshold', () => {
    expect(productFormFromRow({ min_stock_level: null }).minStockLevel).toBe('')
    expect(productFormFromRow({}).minStockLevel).toBe('')
    expect(productFormFromRow({ min_stock_level: 7 }).minStockLevel).toBe('7')
  })
})
