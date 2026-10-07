import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AuthCallbackPage from './AuthCallbackPage.jsx'
import { currentUser, isAdminUser } from '../services/authService.js'
import { supabase } from '../../../lib/supabaseClient.js'
import '@testing-library/jest-dom'

// Mock dependencies
vi.mock('../services/authService.js', async (importOriginal) => ({
    ...await importOriginal(),
    currentUser: vi.fn(),
    isAdminUser: vi.fn(),
}))

vi.mock('../../../lib/supabaseClient.js', () => ({
    supabase: {
        auth: {
            exchangeCodeForSession: vi.fn(),
        },
    },
}))

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async (importOriginal) => {
    const original = await importOriginal()
    return {
        ...original,
        useNavigate: () => mockNavigate,
    }
})

describe('AuthCallbackPage', () => {
    const originalLocation = window.location
    const originalHistory = window.history

    beforeEach(() => {
        vi.clearAllMocks()
        // Mock window.location and window.history
        delete window.location
        window.location = {
            search: '',
            hash: '',
            pathname: '/auth/callback',
            origin: 'http://localhost:5173',
        }
        window.history.replaceState = vi.fn()
    })

    afterEach(() => {
        window.location = originalLocation
        window.history.replaceState = originalHistory.replaceState
    })

    it('successfully exchanges code for session and redirects customer to /account', async () => {
        window.location.search = '?code=valid-code-123'
        supabase.auth.exchangeCodeForSession.mockResolvedValue({ error: null })
        const mockUser = { id: 'user-123', email: 'customer@example.com' }
        currentUser.mockResolvedValue(mockUser)
        isAdminUser.mockReturnValue(false)

        render(
            <MemoryRouter>
                <AuthCallbackPage />
            </MemoryRouter>
        )

        // Wait for redirect to occur
        await waitFor(() => {
            expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledWith('valid-code-123')
        })
        expect(currentUser).toHaveBeenCalled()
        expect(mockNavigate).toHaveBeenCalledWith('/account', { replace: true })
        expect(window.history.replaceState).toHaveBeenCalledWith({}, expect.any(String), '/auth/callback')
    })

    it('successfully exchanges code for session and preserves phone parameter in final redirect', async () => {
        window.location.search = '?code=phone-code-789&phone=01012345678'
        supabase.auth.exchangeCodeForSession.mockResolvedValue({ error: null })
        const mockUser = { id: 'user-123', email: 'customer@example.com' }
        currentUser.mockResolvedValue(mockUser)
        isAdminUser.mockReturnValue(false)

        render(
            <MemoryRouter>
                <AuthCallbackPage />
            </MemoryRouter>
        )

        await waitFor(() => {
            expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledWith('phone-code-789')
        })
        expect(mockNavigate).toHaveBeenCalledWith('/account?phone=01012345678', { replace: true })
    })

    it('successfully exchanges code for session and redirects admin to /admin', async () => {
        window.location.search = '?code=admin-code-456'
        supabase.auth.exchangeCodeForSession.mockResolvedValue({ error: null })
        const mockAdmin = { id: 'admin-123', email: 'admin@example.com' }
        currentUser.mockResolvedValue(mockAdmin)
        isAdminUser.mockReturnValue(true)

        render(
            <MemoryRouter>
                <AuthCallbackPage />
            </MemoryRouter>
        )

        await waitFor(() => {
            expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledWith('admin-code-456')
        })
        expect(mockNavigate).toHaveBeenCalledWith('/admin', { replace: true })
    })

    it('displays error UI when search parameters contain an error', async () => {
        window.location.search = '?error=unauthorized_client&error_description=The+link+is+expired'

        render(
            <MemoryRouter>
                <AuthCallbackPage />
            </MemoryRouter>
        )

        await waitFor(() => {
            expect(screen.getByRole('alert')).toHaveTextContent(
                'رابط تأكيد الحساب غير صالح أو انتهت صلاحيته. يرجى محاولة التسجيل أو تسجيل الدخول مرة أخرى.'
            )
        })
        expect(mockNavigate).not.toHaveBeenCalled()
        expect(supabase.auth.exchangeCodeForSession).not.toHaveBeenCalled()
    })

    it('displays error UI when code exchange fails', async () => {
        window.location.search = '?code=failed-code'
        supabase.auth.exchangeCodeForSession.mockResolvedValue({ error: new Error('Invalid code') })

        render(
            <MemoryRouter>
                <AuthCallbackPage />
            </MemoryRouter>
        )

        await waitFor(() => {
            expect(screen.getByRole('alert')).toHaveTextContent(
                'رابط تأكيد الحساب غير صالح أو انتهت صلاحيته. يرجى محاولة التسجيل أو تسجيل الدخول مرة أخرى.'
            )
        })
        expect(mockNavigate).not.toHaveBeenCalled()
    })

    it('does not re-exchange code if it is already processed or being processed', async () => {
        // First render
        window.location.search = '?code=already-used-code'
        supabase.auth.exchangeCodeForSession.mockResolvedValue({ error: null })
        currentUser.mockResolvedValue({ id: 'user-123' })
        isAdminUser.mockReturnValue(false)

        const { unmount } = render(
            <MemoryRouter>
                <AuthCallbackPage />
            </MemoryRouter>
        )

        await waitFor(() => {
            expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledTimes(1)
        })

        // Unmount and remount (simulates React strict mode or navigation)
        unmount()
        
        // When remounting, the URL parameters would already be cleared by replaceState
        window.location.search = ''

        render(
            <MemoryRouter>
                <AuthCallbackPage />
            </MemoryRouter>
        )

        // Verify exchangeCodeForSession is still only called once
        expect(supabase.auth.exchangeCodeForSession).toHaveBeenCalledTimes(1)
    })
})
