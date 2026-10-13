import { describe, it, expect, vi, beforeEach } from 'vitest'
import { orderFromRow, withResolvedProductImages } from './orderService.js'
import { supabase } from '../../../lib/supabaseClient.js'

vi.mock('../../../lib/supabaseClient.js', () => ({
    supabase: {
        from: vi.fn(),
    },
}))

const LIVE_IMAGE = 'https://cdn.test/live.jpg'
const SNAPSHOT_IMAGE = 'https://cdn.test/snapshot.jpg'

function orders() {
    return [
        {
            id: 'o1',
            order_number: '100',
            total_amount: 300,
            order_items: [
                { id: 'i1', product_id: 'p1', product_name: 'كريم', quantity: 2, unit_price: 150 },
                { id: 'i2', product_id: 'p2', product_name: 'سيروم', quantity: 1, unit_price: 50 },
            ],
        },
    ]
}

function mockProductsLookup(rows) {
    supabase.from.mockReturnValue({
        select: () => ({
            in: () => Promise.resolve({ data: rows, error: null }),
        }),
    })
}

describe('withResolvedProductImages', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('fills image_url for every line item from a single products read', async () => {
        const inCall = vi.fn()
        supabase.from.mockReturnValue({
            select: () => ({
                in: (...args) => {
                    inCall(...args)
                    return Promise.resolve({
                        data: [
                            { id: 'p1', image_urls: [LIVE_IMAGE] },
                            { id: 'p2', image_urls: [LIVE_IMAGE] },
                        ],
                        error: null,
                    })
                },
            }),
        })

        const resolved = await withResolvedProductImages(orders())

        expect(supabase.from).toHaveBeenCalledTimes(1)
        expect(inCall).toHaveBeenCalledWith('id', ['p1', 'p2'])
        expect(resolved[0].order_items.map(item => item.image_url)).toEqual([LIVE_IMAGE, LIVE_IMAGE])
    })

    it('keeps the stored snapshot when the product has no image left', async () => {
        mockProductsLookup([{ id: 'p1', image_urls: [] }, { id: 'p2', image_urls: [LIVE_IMAGE] }])

        const rows = orders()
        rows[0].order_items[0].image_url = SNAPSHOT_IMAGE

        const resolved = await withResolvedProductImages(rows)

        expect(resolved[0].order_items[0].image_url).toBe(SNAPSHOT_IMAGE)
        expect(resolved[0].order_items[1].image_url).toBe(LIVE_IMAGE)
    })

    it('returns the rows untouched instead of failing when the products read errors', async () => {
        supabase.from.mockReturnValue({
            select: () => ({
                in: () => Promise.resolve({ data: null, error: { message: 'boom' } }),
            }),
        })

        const rows = orders()
        await expect(withResolvedProductImages(rows)).resolves.toEqual(rows)
    })

    it('skips the products read entirely when there are no orders', async () => {
        await expect(withResolvedProductImages([])).resolves.toEqual([])
        expect(supabase.from).not.toHaveBeenCalled()
    })
})

describe('orderFromRow with resolved images', () => {
    it('surfaces the resolved image on the admin order view model', async () => {
        mockProductsLookup([{ id: 'p1', image_urls: [LIVE_IMAGE] }, { id: 'p2', image_urls: [LIVE_IMAGE] }])

        const [row] = await withResolvedProductImages(orders())
        const view = orderFromRow({ ...row, customers: {} })

        expect(view.items.map(item => item.imageUrl)).toEqual([LIVE_IMAGE, LIVE_IMAGE])
    })
})

describe('orderFromRow persisted breakdown passthrough', () => {
    it('passes the stored amounts through so they are not re-derived downstream', () => {
        const view = orderFromRow({
            id: 'o1',
            order_number: '100',
            total_amount: 315,
            payment_method: 'cash',
            subtotal_amount: 250,
            shipping_fee: 50,
            cod_fee: 15,
            discount_amount: 0,
            customers: {},
            order_items: [{ id: 'i1', product_id: 'p1', product_name: 'كريم', quantity: 1, unit_price: 250 }],
        })

        expect(view).toMatchObject({
            payment_method: 'cash',
            subtotal_amount: 250,
            shipping_fee: 50,
            cod_fee: 15,
            discount_amount: 0,
        })
    })

    it('reports pre-migration rows as null so they take the legacy path', () => {
        const view = orderFromRow({
            id: 'o1',
            order_number: '100',
            total_amount: 300,
            customers: {},
            order_items: [{ id: 'i1', product_id: 'p1', product_name: 'كريم', quantity: 1, unit_price: 300 }],
        })

        expect(view.subtotal_amount).toBeNull()
        expect(view.shipping_fee).toBeNull()
        expect(view.cod_fee).toBeNull()
        expect(view.discount_amount).toBeNull()
        expect(view.payment_method).toBeNull()
    })
})

describe('orderFromRow raw createdAt passthrough', () => {
    const baseRow = {
        id: 'o1',
        order_number: '100',
        total_amount: 300,
        customers: { full_name: 'سارة', phone: '201234567890' },
        order_items: [{ id: 'i1', product_id: 'p1', product_name: 'كريم', quantity: 2, unit_price: 150 }],
    }

    it('exposes the raw ISO timestamp behind the formatted `date`', () => {
        const placedAt = '2026-07-29T10:00:00Z'
        const view = orderFromRow({ ...baseRow, placed_at: placedAt })

        expect(view.createdAt).toBe(placedAt)
        // `date` stays the pre-formatted Arabic string, so the modal can fall
        // back to it instead of rendering "Invalid Date".
        expect(view.date).not.toBe(placedAt)
    })

    it('reads null when the row carries no placed_at, so consumers fall back to `date`', () => {
        const view = orderFromRow(baseRow)

        expect(view.createdAt).toBeNull()
        expect(view.date).toBe('تاريخ غير معروف')
    })

    it('is null in the missing-row early return', () => {
        expect(orderFromRow(null).createdAt).toBeNull()
    })
})
