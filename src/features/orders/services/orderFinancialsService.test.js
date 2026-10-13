import { describe, expect, it } from 'vitest'
import { calculateOrderFinancials } from './orderFinancialsService.js'

const SETTINGS = { shippingFee: 50, codFee: 15 }

/** Legacy row: pre-migration, so none of the breakdown columns are present. */
function legacyOrder(overrides = {}) {
    return {
        total_amount: 265,
        order_items: [{ id: '1', product_name: 'سيروم', quantity: 2, unit_price: 100 }],
        ...overrides,
    }
}

/** Modern row: `place_storefront_order` persisted a complete breakdown. */
function modernOrder(breakdown = {}, overrides = {}) {
    return {
        total_amount: 265,
        payment_method: 'cash',
        subtotal_amount: 200,
        shipping_fee: 50,
        cod_fee: 15,
        discount_amount: 0,
        order_items: [{ id: '1', product_name: 'سيروم', quantity: 2, unit_price: 100 }],
        ...breakdown,
        ...overrides,
    }
}

describe('calculateOrderFinancials', () => {
    describe('stored breakdown (modern orders)', () => {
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

        it('reports the persisted amounts verbatim', () => {
            const result = calculateOrderFinancials(modernOrder(), SETTINGS)

            expect(result).toMatchObject({
                subtotal: 200,
                shippingFee: 50,
                codFee: 15,
                discount: 0,
                grandTotal: 265,
                isCashOnDelivery: true,
                paymentMethodLabel: 'الدفع عند الاستلام (كاش)',
            })
        })

        // Regression guard: a `diff` the old heuristic would have mangled must
        // be ignored entirely once the RPC has persisted real amounts.
        it('does not re-infer fees when the persisted values contradict the gap', () => {
            // gap = 65, which matches none of the legacy branches (50, 15, 65
            // is shipping+cod but the stored rows disagree with both).
            const result = calculateOrderFinancials(
                modernOrder({
                    total_amount: 999,
                    subtotal_amount: 210,
                    shipping_fee: 40,
                    cod_fee: 12,
                    discount_amount: 3,
                }),
                SETTINGS,
            )

            expect(result.subtotal).toBe(210)
            expect(result.shippingFee).toBe(40)
            expect(result.codFee).toBe(12)
            expect(result.discount).toBe(3)
            expect(result.grandTotal).toBe(999)
        })

        // The exact regression the nullable design exists to prevent: 0 is a
        // recorded amount, not a missing one. A cash order with a waived COD
        // fee must never be back-filled with the configured default.
        it('honours a genuinely recorded shipping_fee = 0 and cod_fee = 0', () => {
            const result = calculateOrderFinancials(
                modernOrder({
                    payment_method: 'wallet',
                    total_amount: 200,
                    subtotal_amount: 200,
                    shipping_fee: 0,
                    cod_fee: 0,
                    discount_amount: 0,
                }),
                SETTINGS,
            )

            expect(result.shippingFee).toBe(0)
            expect(result.codFee).toBe(0)
            expect(result.discount).toBe(0)
            expect(result.subtotal).toBe(200)
            expect(result.grandTotal).toBe(200)
            expect(result.isCashOnDelivery).toBe(false)
        })

        it('does not back-fill a COD fee a cash order never paid', () => {
            // Old code hit `isCashOnDelivery && codFee === 0` and charged the
            // configured 15 EGP COD fee onto an order the RPC recorded as free.
            const result = calculateOrderFinancials(
                modernOrder({
                    payment_method: 'cash',
                    total_amount: 200,
                    subtotal_amount: 200,
                    shipping_fee: 0,
                    cod_fee: 0,
                    discount_amount: 0,
                }),
                SETTINGS,
            )

            expect(result.codFee).toBe(0)
            expect(result.shippingFee).toBe(0)
            expect(result.isCashOnDelivery).toBe(true)
            expect(result.paymentMethodLabel).toBe('الدفع عند الاستلام (كاش)')
        })

        it('does not invent a COD fee for a wallet order that recorded cod_fee = 0', () => {
            const result = calculateOrderFinancials(
                modernOrder({
                    payment_method: 'wallet',
                    total_amount: 250,
                    subtotal_amount: 200,
                    shipping_fee: 50,
                    cod_fee: 0,
                    discount_amount: 0,
                }),
                SETTINGS,
            )

            expect(result.codFee).toBe(0)
            expect(result.isCashOnDelivery).toBe(false)
            expect(result.paymentMethodLabel).toBe('محفظة إلكترونية / إنستا باي')
        })

        it('renders a recorded offer discount', () => {
            const result = calculateOrderFinancials(
                modernOrder({
                    subtotal_amount: 200,
                    shipping_fee: 50,
                    cod_fee: 0,
                    discount_amount: 20,
                    payment_method: 'wallet',
                    total_amount: 230,
                }),
                SETTINGS,
            )

            expect(result.discount).toBe(20)
        })

        it('prefers the stored subtotal over recomputing line totals', () => {
            const result = calculateOrderFinancials(
                modernOrder({
                    // Item snapshot disagrees with what was actually charged.
                    subtotal_amount: 175,
                    order_items: [{ id: '1', product_name: 'سيروم', quantity: 2, unit_price: 100 }],
                }),
                SETTINGS,
            )

            expect(result.subtotal).toBe(175)
        })

        it('falls back to recomputing the subtotal when the stored value is unusable', () => {
            const result = calculateOrderFinancials(
                modernOrder({ subtotal_amount: 'not-a-number' }),
                SETTINGS,
            )

            expect(result.subtotal).toBe(200)
        })
    })

    describe('inference (legacy orders only)', () => {
        it('splits shipping and COD fees for explicit cash orders', () => {
            const result = calculateOrderFinancials(
                legacyOrder({ payment_method: 'cash' }),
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
            // gap of 50 is shipping only, which is what a wallet order looks like.
            const result = calculateOrderFinancials(
                legacyOrder({ payment_method: 'wallet', total_amount: 250 }),
                SETTINGS,
            )

            expect(result.subtotal).toBe(200)
            expect(result.shippingFee).toBe(50)
            expect(result.codFee).toBe(0)
            expect(result.isCashOnDelivery).toBe(false)
            expect(result.paymentMethodLabel).toBe('محفظة إلكترونية / إنستا باي')
        })

        it('runs inference when only some breakdown columns are present', () => {
            const result = calculateOrderFinancials(
                legacyOrder({
                    payment_method: 'cash',
                    subtotal_amount: 200,
                    shipping_fee: 50,
                    // cod_fee / discount_amount never landed.
                    cod_fee: undefined,
                    discount_amount: undefined,
                }),
                SETTINGS,
            )

            expect(result.shippingFee).toBe(50)
            expect(result.codFee).toBe(15)
        })

        it('guesses cash only when no method is stored and the gap is shipping + COD', () => {
            const result = calculateOrderFinancials(legacyOrder(), SETTINGS)

            expect(result.isCashOnDelivery).toBe(true)
            expect(result.shippingFee).toBe(50)
            expect(result.codFee).toBe(15)
        })

        it('never infers cash from the shipping address text', () => {
            const result = calculateOrderFinancials(
                legacyOrder({
                    payment_method: 'wallet',
                    total_amount: 250,
                    shipping_address: 'الدفع كاش عند الاستلام، الاتصال قبل الوصول',
                }),
                SETTINGS,
            )

            expect(result.isCashOnDelivery).toBe(false)
            expect(result.codFee).toBe(0)
        })

        it('ignores the legacy resolvedShippingFee / resolvedCodFee aliases', () => {
            const result = calculateOrderFinancials(
                legacyOrder({
                    payment_method: 'wallet',
                    total_amount: 300,
                    resolvedShippingFee: 999,
                    resolvedCodFee: 888,
                }),
                SETTINGS,
            )

            expect(result.shippingFee).toBe(100)
            expect(result.codFee).toBe(0)
        })

        // A negative diff means total_amount < sum(unit_price * quantity): a
        // data inconsistency, not an offer discount.
        it('does not turn a negative gap into an offer discount', () => {
            const result = calculateOrderFinancials(
                legacyOrder({ payment_method: 'wallet', total_amount: 180 }),
                SETTINGS,
            )

            expect(result.subtotal).toBe(200)
            expect(result.discount).toBe(0)
            expect(result.shippingFee).toBe(0)
            expect(result.codFee).toBe(0)
            expect(result.grandTotal).toBe(180)
        })

        it('still charges a COD fee for a cash order charged below the subtotal', () => {
            const result = calculateOrderFinancials(
                legacyOrder({ payment_method: 'cash', total_amount: 180 }),
                SETTINGS,
            )

            expect(result.discount).toBe(0)
            expect(result.codFee).toBe(15)
            expect(result.isCashOnDelivery).toBe(true)
        })

        it('uses the configured store settings rather than the hardcoded defaults', () => {
            const result = calculateOrderFinancials(
                legacyOrder({ payment_method: 'cash', total_amount: 290 }),
                { shippingFee: 60, codFee: 30 },
            )

            expect(result.shippingFee).toBe(60)
            expect(result.codFee).toBe(30)
        })
    })

    it('normalises raw rows and orderFromRow view models to the same shape', () => {
        const raw = calculateOrderFinancials(
            modernOrder({
                order_items: [
                    { id: 'i1', product_id: 'p1', product_name: 'سيروم', quantity: 2, unit_price: 100 },
                ],
            }),
            SETTINGS,
        )

        const view = calculateOrderFinancials(
            {
                totalRaw: 265,
                payment_method: 'cash',
                subtotal_amount: 200,
                shipping_fee: 50,
                cod_fee: 15,
                discount_amount: 0,
                items: [{ name: 'سيروم', quantity: 2, unitPriceRaw: 100 }],
            },
            SETTINGS,
        )

        expect(view).toMatchObject({
            subtotal: raw.subtotal,
            shippingFee: raw.shippingFee,
            codFee: raw.codFee,
            discount: raw.discount,
            grandTotal: raw.grandTotal,
            isCashOnDelivery: raw.isCashOnDelivery,
            paymentMethodLabel: raw.paymentMethodLabel,
        })
    })
})