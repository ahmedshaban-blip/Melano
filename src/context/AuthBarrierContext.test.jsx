import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { AuthBarrierProvider, useAuthInterception } from '../features/auth/index.js'
import { useAuthSession } from '../features/auth/index.js'
import React from 'react'
import '@testing-library/jest-dom'

// Mock dependencies
vi.mock('../features/auth/hooks/useAuthSession.js', () => ({
    useAuthSession: vi.fn(),
}))

// Test Component using interception hook
function TestComponent({ actionType, product }) {
    const { handleAction } = useAuthInterception()
    const [status, setStatus] = React.useState('idle')

    const trigger = () => {
        handleAction(actionType, product, () => {
            setStatus('executed')
        })
    }

    return (
        <div>
            <button onClick={trigger}>Trigger Action</button>
            <span data-testid="status">{status}</span>
        </div>
    )
}

describe('AuthBarrierContext', () => {
    const mockUser = { id: 'user-123', email: 'test@example.com' }
    const mockProduct = { id: 'prod-456', title: 'Luxury Cream', price: 99.9 }
    let resumePendingAction
    let loginRequested

    beforeEach(() => {
        vi.clearAllMocks()
        sessionStorage.clear()
        resumePendingAction = vi.fn()
        loginRequested = vi.fn()
    })

    it('runs callback immediately for authenticated user', () => {
        useAuthSession.mockReturnValue({ isLoadingSession: false, user: mockUser })

        render(
            <AuthBarrierProvider onResumePendingAction={resumePendingAction} onLoginRequested={loginRequested}>
                <TestComponent actionType="ADD_TO_CART" product={mockProduct} />
            </AuthBarrierProvider>
        )

        fireEvent.click(screen.getByText('Trigger Action'))

        expect(screen.getByTestId('status').textContent).toBe('executed')
        expect(sessionStorage.getItem('melano_pending_action')).toBeNull()
    })

    it('intercepts guest user and shows login modal with correct Arabic text', () => {
        useAuthSession.mockReturnValue({ isLoadingSession: false, user: null })

        render(
            <AuthBarrierProvider onResumePendingAction={resumePendingAction} onLoginRequested={loginRequested}>
                <TestComponent actionType="ADD_TO_CART" product={mockProduct} />
            </AuthBarrierProvider>
        )

        fireEvent.click(screen.getByText('Trigger Action'))

        // Callback not executed
        expect(screen.getByTestId('status').textContent).toBe('idle')

        // Pending action saved
        const pending = JSON.parse(sessionStorage.getItem('melano_pending_action'))
        expect(pending).toEqual({ type: 'ADD_TO_CART', productId: mockProduct.id })

        // Modal matches exact Arabic text
        expect(screen.getByText('برجاء تسجيل الدخول لإتمام عمليتك')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'تسجيل الدخول' })).toBeInTheDocument()
    })

    it('navigates to /login when clicking login button in modal', () => {
        useAuthSession.mockReturnValue({ isLoadingSession: false, user: null })

        render(
            <AuthBarrierProvider onResumePendingAction={resumePendingAction} onLoginRequested={loginRequested}>
                <TestComponent actionType="ADD_TO_CART" product={mockProduct} />
            </AuthBarrierProvider>
        )

        fireEvent.click(screen.getByText('Trigger Action'))
        fireEvent.click(screen.getByRole('button', { name: 'تسجيل الدخول' }))

        expect(loginRequested).toHaveBeenCalled()
    })

    it('resumes ADD_TO_CART pending action once logged in and navigates to /cart', async () => {
        // Setup pending action in sessionStorage
        sessionStorage.setItem('melano_pending_action', JSON.stringify({
            type: 'ADD_TO_CART',
            productId: 'prod-456'
        }))

        // Mount with user now authenticated
        useAuthSession.mockReturnValue({ isLoadingSession: false, user: mockUser })

        render(
            <AuthBarrierProvider onResumePendingAction={resumePendingAction} onLoginRequested={loginRequested}>
                <div>Mounted</div>
            </AuthBarrierProvider>
        )

        await waitFor(() => {
            expect(resumePendingAction).toHaveBeenCalledWith({
                type: 'ADD_TO_CART',
                productId: 'prod-456',
                user: mockUser,
            })
        })
        expect(sessionStorage.getItem('melano_pending_action')).toBeNull()
    })

    it('resumes ADD_TO_WISHLIST pending action once logged in and navigates to /wishlist', async () => {
        sessionStorage.setItem('melano_pending_action', JSON.stringify({
            type: 'ADD_TO_WISHLIST',
            productId: 'prod-456'
        }))

        useAuthSession.mockReturnValue({ isLoadingSession: false, user: mockUser })

        render(
            <AuthBarrierProvider onResumePendingAction={resumePendingAction} onLoginRequested={loginRequested}>
                <div>Mounted</div>
            </AuthBarrierProvider>
        )

        await waitFor(() => {
            expect(resumePendingAction).toHaveBeenCalledWith({
                type: 'ADD_TO_WISHLIST',
                productId: 'prod-456',
                user: mockUser,
            })
        })
        expect(sessionStorage.getItem('melano_pending_action')).toBeNull()
    })

    it('resumes QUICK_BUY pending action once logged in and navigates to payment page', async () => {
        sessionStorage.setItem('melano_pending_action', JSON.stringify({
            type: 'QUICK_BUY',
            productId: 'prod-456'
        }))

        useAuthSession.mockReturnValue({ isLoadingSession: false, user: mockUser })

        render(
            <AuthBarrierProvider onResumePendingAction={resumePendingAction} onLoginRequested={loginRequested}>
                <div>Mounted</div>
            </AuthBarrierProvider>
        )

        await waitFor(() => {
            expect(resumePendingAction).toHaveBeenCalledWith({
                type: 'QUICK_BUY',
                productId: 'prod-456',
                user: mockUser,
            })
        })
        expect(sessionStorage.getItem('melano_pending_action')).toBeNull()
    })
})
