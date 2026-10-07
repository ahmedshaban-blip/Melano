import { describe, it, expect } from 'vitest'
import { isAdminUser } from './authService.js'

describe('isAdminUser', () => {
    it('returns true when user has admin role in app_metadata', () => {
        const user = {
            app_metadata: { role: 'admin' },
            user_metadata: {}
        }
        expect(isAdminUser(user)).toBe(true)
    })

    it('returns false when user has admin role in user_metadata but not app_metadata', () => {
        const user = {
            app_metadata: {},
            user_metadata: { role: 'admin' }
        }
        expect(isAdminUser(user)).toBe(false)
    })

    it('returns false when user does not have admin role in either metadata', () => {
        const user = {
            app_metadata: { role: 'client' },
            user_metadata: { role: 'client' }
        }
        expect(isAdminUser(user)).toBe(false)
    })

    it('returns false for null or undefined user', () => {
        expect(isAdminUser(null)).toBe(false)
        expect(isAdminUser(undefined)).toBe(false)
    })
})
