import { describe, expect, it } from 'vitest'
import { calculateOrderFinancials } from './orderFinancialsService.js'

const SETTINGS = { shippingFee: 50, codFee: 15 }

describe('calculateOrderFinancials', () => {
    it('returns zeroed breakdown for a missing order', () => {
        expect(calculateOrderFinancials(null, SETTINGS)).toMatchObject({
            subtotal: 0,
            shippingFee: 0,
            codFee: 0,
            discount: 0,
            grandTotal: 0,
            isCashOnDelivery: false,
        })
    })

    it('splits shipping and COD fees for explicit cash orders', () => {
        const result = calculateOrderFinancials(
            {
                payment_method: 'cash',
                total_amount: 265,
                order_items: [{ id: '1', product_name: 'سيروم', quantity: 2, unit_price: 100 }],
            },
            SETTINGS,
        )

        expect(result.subtotal).toBe(200)
        expect(result.shippingFee).toBe(50)
        expect(result.codFee).toBe(15)
        expect(result.grandTotal).toBe(265)
        expect(result.isCashOnDelivery).toBe(true)
        expect(result.paymentMethodLabel).toBe('الدفع عند الاستلام (كاش)')
    })

    it('omits COD fee for wallet orders', () => {
        const result = calculateOrderFinancials(
            {
                payment_method: 'wallet',
                total_amount: 250,
                order_items: [{ id: '1', product_name: 'سيروم', quantity: 2, unit_price: 100 }],
            },
            SETTINGS,
        )

        expect(result.subtotal).toBe(200)
        expect(result.shippingFee).toBe(50)
        expect(result.codFee).toBe(0)
        expect(result.isCashOnDelivery).toBe(false)
        expect(result.paymentMethodLabel).toBe('محفظة إلكترونية / إنستا باي')
    })

    it('records offer discounts when the total is below the subtotal', () => {
        const result = calculateOrderFinancials(
            {
                payment_method: 'wallet',
                total_amount: 180,
                order_items: [{ id: '1', product_name: 'سيروم', quantity: 2, unit_price: 100 }],
            },
            SETTINGS,
        )

        expect(result.subtotal).toBe(200)
        expect(result.discount).toBe(20)
        expect(result.grandTotal).toBe(180)
    })
})
