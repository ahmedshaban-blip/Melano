import { describe, expect, it } from 'vitest'
import { normalizeEgyptianPhone } from '../utils/phoneNumbers.js'

describe('normalizeEgyptianPhone', () => {
    it('normalizes supported Egyptian local and international numbers', () => {
        expect(normalizeEgyptianPhone('01012345678')).toBe('201012345678')
        expect(normalizeEgyptianPhone('+20 10 1234 5678')).toBe('201012345678')
    })

    it('rejects unsupported phone formats', () => {
        expect(normalizeEgyptianPhone('0123456789')).toBe('')
        expect(normalizeEgyptianPhone('+971501234567')).toBe('')
    })
})
