import { describe, it, expect } from 'vitest'
import { productCardFromRow, normalizeArabic } from './productService.js'

describe('productCardFromRow', () => {
    it('sets originalPrice to null if original_price is equal to price', () => {
        const productRow = {
            id: 'p-1',
            brand: 'Melano',
            title: 'Test Product',
            price: 500,
            original_price: 500,
            image_urls: ['http://example.com/image.png'],
            tags: ['Featured']
        }
        const card = productCardFromRow(productRow)
        expect(card.originalPrice).toBeNull()
        expect(card.price).toBe(500)
    })

    it('sets originalPrice to null if original_price is less than price', () => {
        const productRow = {
            id: 'p-2',
            brand: 'Melano',
            title: 'Test Product 2',
            price: 500,
            original_price: 450,
            image_urls: ['http://example.com/image.png'],
            tags: ['Featured']
        }
        const card = productCardFromRow(productRow)
        expect(card.originalPrice).toBeNull()
        expect(card.price).toBe(500)
    })

    it('sets originalPrice if original_price is greater than price', () => {
        const productRow = {
            id: 'p-3',
            brand: 'Melano',
            title: 'Test Product 3',
            price: 500,
            original_price: 600,
            image_urls: ['http://example.com/image.png'],
            tags: ['Featured']
        }
        const card = productCardFromRow(productRow)
        expect(card.originalPrice).toBe(600)
        expect(card.price).toBe(500)
    })

    it('sets originalPrice to null if original_price is not provided', () => {
        const productRow = {
            id: 'p-4',
            brand: 'Melano',
            title: 'Test Product 4',
            price: 500,
            original_price: null,
            image_urls: ['http://example.com/image.png'],
            tags: ['Featured']
        }
        const card = productCardFromRow(productRow)
        expect(card.originalPrice).toBeNull()
        expect(card.price).toBe(500)
    })
})

describe('normalizeArabic', () => {
    it('normalizes all Alef variants to plain Alef', () => {
        expect(normalizeArabic('أ')).toBe('ا')
        expect(normalizeArabic('إ')).toBe('ا')
        expect(normalizeArabic('آ')).toBe('ا')
        expect(normalizeArabic('ا')).toBe('ا')
    })

    it('removes all supported Arabic diacritics', () => {
        // Fatha (َ), Damma (ُ), Kasra (ِ), Fathatan (ً), Dammatan (ٌ), Kasratan (ٍ), Shadda (ّ), Sukun (ْ)
        const withDiacritics = 'عَلَامَةٌ شَدَّتَانِ'
        expect(normalizeArabic(withDiacritics)).toBe('علامة شدتان')
    })

    it('normalizes Alef Maksura to Yeh', () => {
        expect(normalizeArabic('فتى')).toBe('فتي')
    })

    it('normalizes Waw with Hamza to Waw', () => {
        expect(normalizeArabic('رؤية')).toBe('روية')
    })

    it('normalizes Yeh with Hamza to Yeh', () => {
        expect(normalizeArabic('بيئة')).toBe('بيية')
    })

    it('keeps teh marbuta and heh distinct', () => {
        expect(normalizeArabic('مدرسة')).toBe('مدرسة')
        expect(normalizeArabic('مدرسه')).toBe('مدرسه')
    })

    it('preserves unrelated Latin characters and numbers', () => {
        expect(normalizeArabic('Lip Balm 123')).toBe('Lip Balm 123')
    })

    it('supports reverse-direction matching for Alef variants', () => {
        // Check that both stored and search variants normalize to the same form
        expect(normalizeArabic('أحمر')).toBe(normalizeArabic('احمر'))
        expect(normalizeArabic('إضاءة')).toBe(normalizeArabic('اضاءة'))
        expect(normalizeArabic('آثار')).toBe(normalizeArabic('اثار'))
    })
})
