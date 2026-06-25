import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom/vitest'
import { StorefrontNav } from './StorefrontNav.jsx'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { useCart } from '../../context/CartContext.jsx'
import { searchProductsByTitle } from '../../services/productService.js'

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom')

    return {
        ...actual,
        useNavigate: () => mockNavigate,
    }
})

vi.mock('../../hooks/useAuthSession.js', () => ({
    useAuthSession: vi.fn(),
}))

vi.mock('../../context/CartContext.jsx', () => ({
    useCart: vi.fn(),
}))

vi.mock('../../lib/supabaseClient.js', () => ({
    supabase: {
        auth: {
            signOut: vi.fn(),
        },
    },
}))

vi.mock('../../services/productService.js', () => ({
    formatCurrency: vi.fn((amount) => `${amount} EGP`),
    productImageUrlFallback: vi.fn(() => 'fallback-image.png'),
    searchProductsByTitle: vi.fn(),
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

        expect(searchProductsByTitle).not.toHaveBeenCalled()
    })

    it('debounces the first query and renders matching results', async () => {
        searchProductsByTitle.mockResolvedValue({
            products: [
                {
                    id: 'prod-1',
                    title: 'سيروم ذهبي',
                    price: 250,
                    image_urls: ['serum.png'],
                },
            ],
            hasMore: false,
        })

        render(
            <MemoryRouter>
                <StorefrontNav />
            </MemoryRouter>
        )

        const searchInput = screen.getAllByLabelText('بحث عن المنتجات')[1]
        fireEvent.focus(searchInput)
        fireEvent.change(searchInput, { target: { value: 'س' } })

        await sleep(150)
        expect(searchProductsByTitle).not.toHaveBeenCalled()

        await sleep(150) // total 300ms, which is > 250ms debounce

        await waitFor(() => {
            expect(searchProductsByTitle).toHaveBeenCalledWith('س', { page: 0, pageSize: 10 })
        })

        expect(await screen.findByText('سيروم ذهبي')).toBeInTheDocument()
        expect(screen.getByText('250 EGP')).toBeInTheDocument()
        await waitFor(() => {
            expect(screen.queryByText('جاري البحث عن المنتجات...')).not.toBeInTheDocument()
        })
    })

    it('renders the empty state after a successful search with zero matches', async () => {
        searchProductsByTitle.mockResolvedValue({
            products: [],
            hasMore: false,
        })

        render(
            <MemoryRouter>
                <StorefrontNav />
            </MemoryRouter>
        )

        const searchInput = screen.getAllByLabelText('بحث عن المنتجات')[1]
        fireEvent.focus(searchInput)
        fireEvent.change(searchInput, { target: { value: 'غير موجود' } })
        await sleep(300)

        expect(await screen.findByText('لا توجد نتائج')).toBeInTheDocument()
        expect(screen.getByText('جرّب البحث باسم منتج آخر أو استخدم كلمات أقصر.')).toBeInTheDocument()
        expect(screen.queryByText('جاري البحث عن المنتجات...')).not.toBeInTheDocument()
    })

    it('ignores stale responses when a newer query completes later', async () => {
        let resolveFirstRequest
        let resolveSecondRequest

        searchProductsByTitle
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
            expect(searchProductsByTitle).toHaveBeenNthCalledWith(1, 'س', { page: 0, pageSize: 10 })
        })

        fireEvent.change(searchInput, { target: { value: 'سي' } })
        await sleep(300)

        await waitFor(() => {
            expect(searchProductsByTitle).toHaveBeenNthCalledWith(2, 'سي', { page: 0, pageSize: 10 })
        })

        resolveSecondRequest({
            products: [{ id: 'prod-2', title: 'سيروم سي', price: 300, image_urls: [] }],
            hasMore: false,
        })

        expect(await screen.findByText('سيروم سي')).toBeInTheDocument()

        resolveFirstRequest({
            products: [{ id: 'prod-1', title: 'سيروم قديم', price: 200, image_urls: [] }],
            hasMore: false,
        })

        await sleep(50)
        expect(screen.queryByText('سيروم قديم')).not.toBeInTheDocument()
    })

    it('loads 10 more results without duplicates and hides load more when exhausted', async () => {
        searchProductsByTitle
            .mockResolvedValueOnce({
                products: [
                    { id: 'prod-1', title: 'نتيجة 1', price: 100, image_urls: [] },
                    { id: 'prod-2', title: 'نتيجة 2', price: 200, image_urls: [] },
                ],
                hasMore: true,
            })
            .mockResolvedValueOnce({
                products: [
                    { id: 'prod-2', title: 'نتيجة 2', price: 200, image_urls: [] },
                    { id: 'prod-3', title: 'نتيجة 3', price: 300, image_urls: [] },
                ],
                hasMore: false,
            })

        render(
            <MemoryRouter>
                <StorefrontNav />
            </MemoryRouter>
        )

        const searchInput = screen.getAllByLabelText('بحث عن المنتجات')[1]
        fireEvent.focus(searchInput)
        fireEvent.change(searchInput, { target: { value: 'نتيجة' } })
        await sleep(300)

        expect(await screen.findByText('نتيجة 1')).toBeInTheDocument()

        fireEvent.click(screen.getByRole('button', { name: 'عرض المزيد' }))

        await waitFor(() => {
            expect(searchProductsByTitle).toHaveBeenNthCalledWith(2, 'نتيجة', { page: 1, pageSize: 10 })
        })

        expect(await screen.findByText('نتيجة 3')).toBeInTheDocument()
        expect(screen.getAllByText('نتيجة 2')).toHaveLength(1)
        expect(screen.queryByRole('button', { name: 'عرض المزيد' })).not.toBeInTheDocument()
    })

    it('shows retry actions for initial and load-more failures', async () => {
        searchProductsByTitle
            .mockRejectedValueOnce(new Error('network'))
            .mockResolvedValueOnce({
                products: [{ id: 'prod-1', title: 'عطر فاخر', price: 500, image_urls: [] }],
                hasMore: true,
            })
            .mockRejectedValueOnce(new Error('load-more'))
            .mockResolvedValueOnce({
                products: [{ id: 'prod-2', title: 'عطر إضافي', price: 650, image_urls: [] }],
                hasMore: false,
            })

        render(
            <MemoryRouter>
                <StorefrontNav />
            </MemoryRouter>
        )

        const searchInput = screen.getAllByLabelText('بحث عن المنتجات')[1]
        fireEvent.focus(searchInput)
        fireEvent.change(searchInput, { target: { value: 'عطر' } })
        await sleep(300)

        expect(await screen.findByText('تعذر تحميل النتائج')).toBeInTheDocument()

        fireEvent.click(screen.getByRole('button', { name: 'إعادة المحاولة' }))
        expect(await screen.findByText('عطر فاخر')).toBeInTheDocument()

        fireEvent.click(screen.getByRole('button', { name: 'عرض المزيد' }))
        expect(await screen.findByText('تعذر تحميل نتائج البحث حالياً. يرجى المحاولة مرة أخرى.')).toBeInTheDocument()

        fireEvent.click(screen.getByRole('button', { name: 'إعادة المحاولة' }))
        expect(await screen.findByText('عطر إضافي')).toBeInTheDocument()
    })

    it('navigates to the product details route when selecting a result', async () => {
        searchProductsByTitle.mockResolvedValue({
            products: [{ id: 'prod-7', title: 'كريم ليلي', price: 150, image_urls: [] }],
            hasMore: false,
        })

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
})
