import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom/vitest'
import { StorefrontNav } from './StorefrontNav.jsx'
import { useAuthSession } from '../../../features/auth/index.js'
import { useCart } from '../../../features/cart/index.js'
import { searchProducts } from '../../../features/catalog/index.js'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom')

    return {
        ...actual,
        useNavigate: () => mockNavigate,
    }
})

vi.mock('../../../features/auth/hooks/useAuthSession.js', () => ({
    useAuthSession: vi.fn(),
}))

vi.mock('../../../features/cart/store/CartContext.jsx', () => ({
    useCart: vi.fn(),
}))

vi.mock('../../../lib/supabaseClient.js', () => ({
    supabase: {
        auth: {
            signOut: vi.fn(),
        },
    },
}))

vi.mock('../../../features/catalog/services/productService.js', () => ({
    formatCurrency: vi.fn((amount) => `${amount} EGP`),
    productImageUrlFallback: vi.fn(() => 'fallback-image.png'),
    handleProductImageError: vi.fn(),
    searchProducts: vi.fn(),
    searchSuggestionsFromProducts: vi.fn((products) => ({
        products: Array.isArray(products) ? products : [],
        brands: [],
        categories: [],
    })),
}))

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

describe('StorefrontNav', () => {
    beforeEach(() => {
        vi.clearAllMocks()
        useAuthSession.mockReturnValue({ isLoadingSession: false, user: null })
        useCart.mockReturnValue({ cartItems: [] })
    })

    it('keeps search inactive while the input is empty', () => {
        render(
            <MemoryRouter>
                <StorefrontNav />
            </MemoryRouter>
        )

        expect(searchProducts).not.toHaveBeenCalled()
    })


    it('renders the branded logo mark inside the home logo link', () => {
        render(
            <MemoryRouter>
                <StorefrontNav />
            </MemoryRouter>
        )

        const homeLogo = screen.getByRole('link', { name: /MELANO/ })
        const logoMark = homeLogo.querySelector('.home-logo__mark')

        expect(homeLogo).toHaveAttribute('href', '/')
        expect(logoMark).toHaveAttribute('src', '/favicon.png')
        expect(logoMark).toHaveAttribute('alt', 'MELANO')
    })

    it('debounces the first query and renders matching results', async () => {
        searchProducts.mockResolvedValue([
            {
                id: 'prod-1',
                title: 'سيروم ذهبي',
                price: 250,
                image_urls: ['serum.png'],
            },
        ])

        render(
            <MemoryRouter>
                <StorefrontNav />
            </MemoryRouter>
        )

        const searchInput = screen.getAllByLabelText('بحث عن المنتجات')[1]
        fireEvent.focus(searchInput)
        fireEvent.change(searchInput, { target: { value: 'س' } })

        await sleep(150)
        expect(searchProducts).not.toHaveBeenCalled()

        await sleep(150) // total 300ms, which is > 250ms debounce

        await waitFor(() => {
            expect(searchProducts).toHaveBeenCalledWith('س')
        })

        expect(await screen.findByText('سيروم ذهبي')).toBeInTheDocument()
    })

    it('renders the empty state after a successful search with zero matches', async () => {
        searchProducts.mockResolvedValue([])

        render(
            <MemoryRouter>
                <StorefrontNav />
            </MemoryRouter>
        )

        const searchInput = screen.getAllByLabelText('بحث عن المنتجات')[1]
        fireEvent.focus(searchInput)
        fireEvent.change(searchInput, { target: { value: 'غير موجود' } })
        await sleep(300)

        expect(await screen.findByText('لا توجد اقتراحات، جرّبي عرض كل النتائج.')).toBeInTheDocument()
    })

    it('ignores stale responses when a newer query completes later', async () => {
        let resolveFirstRequest
        let resolveSecondRequest

        searchProducts
            .mockImplementationOnce(() => new Promise((resolve) => {
                resolveFirstRequest = resolve
            }))
            .mockImplementationOnce(() => new Promise((resolve) => {
                resolveSecondRequest = resolve
            }))

        render(
            <MemoryRouter>
                <StorefrontNav />
            </MemoryRouter>
        )

        const searchInput = screen.getAllByLabelText('بحث عن المنتجات')[1]
        fireEvent.focus(searchInput)
        fireEvent.change(searchInput, { target: { value: 'س' } })
        await sleep(300)

        await waitFor(() => {
            expect(searchProducts).toHaveBeenNthCalledWith(1, 'س')
        })

        fireEvent.change(searchInput, { target: { value: 'سي' } })
        await sleep(300)

        await waitFor(() => {
            expect(searchProducts).toHaveBeenNthCalledWith(2, 'سي')
        })

        resolveSecondRequest([{ id: 'prod-2', title: 'سيروم سي', price: 300, image_urls: [] }])

        expect(await screen.findByText('سيروم سي')).toBeInTheDocument()

        resolveFirstRequest([{ id: 'prod-1', title: 'سيروم قديم', price: 200, image_urls: [] }])

        await sleep(50)
        expect(screen.queryByText('سيروم قديم')).not.toBeInTheDocument()
    })

    it('navigates to the product details route when selecting a result', async () => {
        searchProducts.mockResolvedValue([{ id: 'prod-7', title: 'كريم ليلي', price: 150, image_urls: [] }])

        render(
            <MemoryRouter>
                <StorefrontNav />
            </MemoryRouter>
        )

        const searchInput = screen.getAllByLabelText('بحث عن المنتجات')[1]
        fireEvent.focus(searchInput)
        fireEvent.change(searchInput, { target: { value: 'كريم' } })
        await sleep(300)

        fireEvent.click(await screen.findByRole('button', { name: /كريم ليلي/ }))

        expect(mockNavigate).toHaveBeenCalledWith('/product/prod-7')
    })

    it('hides account, wishlist, and cart icons for logged-out visitors while keeping login available', () => {
        render(
            <MemoryRouter>
                <StorefrontNav />
            </MemoryRouter>
        )

        expect(screen.queryByRole('link', { name: 'المفضلة' })).not.toBeInTheDocument()
        expect(screen.queryByRole('link', { name: 'سلة التسوق (0)' })).not.toBeInTheDocument()
        expect(screen.queryByRole('link', { name: 'حسابي' })).not.toBeInTheDocument()
        expect(screen.getAllByRole('link', { name: 'تسجيل الدخول' }).at(-1)).toHaveAttribute('href', '/login')
    })

    it('renders the cart link reliably for authenticated users with the exact accessible name "سلة التسوق (2)"', () => {
        useAuthSession.mockReturnValue({ isLoadingSession: false, user: { id: 'user-1' } })
        useCart.mockReturnValue({
            cartItems: [
                { id: 'item-1', productId: 'p-1', quantity: 1 },
                { id: 'item-2', productId: 'p-2', quantity: 1 },
            ],
            cartCount: 2,
        })

        render(
            <MemoryRouter>
                <StorefrontNav />
            </MemoryRouter>
        )

        const cartLink = screen.getByRole('link', { name: 'سلة التسوق (2)' })
        expect(cartLink).toBeInTheDocument()
        expect(cartLink).toHaveAttribute('href', '/cart')
        expect(cartLink).toHaveClass('home-bag-link')
        expect(screen.getByRole('link', { name: 'المفضلة' })).toHaveAttribute('href', '/wishlist')
        expect(screen.getByRole('link', { name: 'حسابي' })).toHaveAttribute('href', '/account')
    })
})
