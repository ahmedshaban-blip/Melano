import { describe, expect, it } from 'vitest'
import { computeCheckoutTotals } from './useCheckoutTotals.js'

const ITEMS = [
    { id: 'a', product: { price: 100 }, quantity: 2 },
    { id: 'b', product: { price: 50 }, quantity: 1 },
]

describe('computeCheckoutTotals', () => {
    it('adds shipping and COD fees below the free-shipping threshold', () => {
        const result = computeCheckoutTotals({
            activeItems: [{ id: 'a', product: { price: 100 }, quantity: 2 }],
            paymentMethod: 'cash',
            codFee: 15,
            baseShippingFee: 50,
            freeShippingThreshold: 250,
            freeShippingActive: true,
        })

        expect(result).toMatchObject({
            subtotal: 200,
            shippingFee: 50,
            codFee: 15,
            discount: 0,
            total: 265,
            grandTotal: 265,
        })
    })

    it('grants free shipping at or above the threshold', () => {
        const result = computeCheckoutTotals({
            activeItems: ITEMS,
            paymentMethod: 'cash',
            codFee: 15,
            baseShippingFee: 50,
            freeShippingThreshold: 250,
            freeShippingActive: true,
        })

        expect(result.subtotal).toBe(250)
        expect(result.shippingFee).toBe(0)
        expect(result.total).toBe(265)
    })

    it('drops the COD fee for wallet payments', () => {
        const result = computeCheckoutTotals({
            activeItems: ITEMS,
            paymentMethod: 'wallet',
            codFee: 15,
            baseShippingFee: 50,
            freeShippingThreshold: 250,
            freeShippingActive: true,
        })

        expect(result.codFee).toBe(0)
        expect(result.total).toBe(250)
    })

    it('charges base shipping when free shipping is disabled', () => {
        const result = computeCheckoutTotals({
            activeItems: ITEMS,
            paymentMethod: 'wallet',
            codFee: 15,
            baseShippingFee: 50,
            freeShippingThreshold: 250,
            freeShippingActive: false,
        })

        expect(result.shippingFee).toBe(50)
        expect(result.total).toBe(300)
    })
})
