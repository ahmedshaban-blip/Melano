import { describe, expect, it } from 'vitest'
import {
    GENERIC_ORDER_ERROR_MESSAGE,
    ORDER_ERROR_MESSAGES,
    getOrderErrorMessage,
} from './orderErrorMessages.js'

const rpcError = (message, extra = {}) => ({ message, ...extra })

describe('getOrderErrorMessage', () => {
    it('maps CUSTOMER_MISMATCH', () => {
        expect(getOrderErrorMessage(rpcError('CUSTOMER_MISMATCH'))).toBe(ORDER_ERROR_MESSAGES.CUSTOMER_MISMATCH)
    })

    it('maps INVALID_PAYMENT_METHOD', () => {
        expect(getOrderErrorMessage(rpcError('INVALID_PAYMENT_METHOD'))).toBe(ORDER_ERROR_MESSAGES.INVALID_PAYMENT_METHOD)
    })

    it('maps EMPTY_ORDER', () => {
        expect(getOrderErrorMessage(rpcError('EMPTY_ORDER'))).toBe(ORDER_ERROR_MESSAGES.EMPTY_ORDER)
    })

    it('maps INVALID_ITEM', () => {
        expect(getOrderErrorMessage(rpcError('INVALID_ITEM'))).toBe(ORDER_ERROR_MESSAGES.INVALID_ITEM)
    })

    it('maps PRODUCT_UNAVAILABLE', () => {
        expect(getOrderErrorMessage(rpcError('PRODUCT_UNAVAILABLE'))).toBe(ORDER_ERROR_MESSAGES.PRODUCT_UNAVAILABLE)
    })

    it('still maps a sentinel when PostgREST wraps it with extra driver context', () => {
        expect(getOrderErrorMessage(rpcError('ERROR: PRODUCT_UNAVAILABLE\nDETAIL: product is not active'))).toBe(
            ORDER_ERROR_MESSAGES.PRODUCT_UNAVAILABLE,
        )
    })

    it('accepts a bare thrown string', () => {
        expect(getOrderErrorMessage('EMPTY_ORDER')).toBe(ORDER_ERROR_MESSAGES.EMPTY_ORDER)
    })

    it('never leaks a raw English permission error', () => {
        const message = getOrderErrorMessage(
            rpcError('permission denied for function place_storefront_order', { code: '42501' }),
        )

        expect(message).toBe(GENERIC_ORDER_ERROR_MESSAGE)
        expect(message).not.toContain('permission')
    })

    it('falls back to Arabic copy for unrecognised driver strings', () => {
        expect(getOrderErrorMessage(rpcError('Failed to fetch'))).toBe(GENERIC_ORDER_ERROR_MESSAGE)
        expect(getOrderErrorMessage(rpcError('Something nobody has seen before'))).toBe(GENERIC_ORDER_ERROR_MESSAGE)
    })

    it('falls back to Arabic copy when there is no usable message', () => {
        expect(getOrderErrorMessage(null)).toBe(GENERIC_ORDER_ERROR_MESSAGE)
        expect(getOrderErrorMessage(undefined)).toBe(GENERIC_ORDER_ERROR_MESSAGE)
        expect(getOrderErrorMessage(new Error())).toBe(GENERIC_ORDER_ERROR_MESSAGE)
        expect(getOrderErrorMessage({})).toBe(GENERIC_ORDER_ERROR_MESSAGE)
    })

    it('returns Arabic copy for every documented sentinel', () => {
        for (const arabicMessage of Object.values(ORDER_ERROR_MESSAGES)) {
            expect(/^[\u0600-\u06FF0-9\s.,،؛:!؟()\-+]+$/.test(arabicMessage)).toBe(true)
        }
    })

    it('does not confuse INVALID_PAYMENT_METHOD with INVALID_ITEM', () => {
        expect(getOrderErrorMessage(rpcError('INVALID_ITEM'))).not.toBe(ORDER_ERROR_MESSAGES.INVALID_PAYMENT_METHOD)
    })
})