import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import OrdersPage from './OrdersPage.jsx'
import { orderRows, updateOrderStatus } from '../../services/orderService.js'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom'

// Mock orderService
vi.mock('../../services/orderService.js', () => ({
    orderRows: vi.fn(),
    updateOrderStatus: vi.fn(),
    orderStatusLabels: {
        new: 'جديد',
        processing: 'قيد التنفيذ',
        shipped: 'تم الشحن',
        delivered: 'تم التوصيل',
        cancelled: 'ملغي',
    },
    orderFromRow: (row) => ({
        id: row.order_number,
        rowId: row.id,
        client: row.customers?.full_name || 'عميل غير معروف',
        avatar: 'ع',
        avatarClass: 'bg-primary',
        date: '2026-06-23',
        total: `${row.total_amount} EGP`,
        totalRaw: row.total_amount,
        subtotal: `${row.total_amount} EGP`,
        shippingFee: 'مجاني',
        status: row.status,
        phone: row.customers?.phone || '',
        address: row.shipping_address || '',
        items: (row.order_items || []).map(item => ({
            name: item.product_name,
            meta: `الكمية: ${item.quantity}`,
            price: `${item.unit_price * item.quantity} EGP`,
            imageUrl: item.image_url,
            unitPriceRaw: item.unit_price,
            quantity: item.quantity,
        })),
    })
}))

// Mock AdminLayout to render children
vi.mock('../../components/layout/AdminLayout.jsx', () => ({
    AdminLayout: ({ children }) => <div data-testid="admin-layout">{children}</div>,
}))

describe('OrdersPage', () => {
    const mockOrders = [
        {
            id: 'order-uuid-1',
            order_number: 'MLN-123456',
            status: 'new',
            total_amount: 1000,
            shipping_address: 'القاهرة | 01012345678 | شارع المعز',
            placed_at: '2026-06-23T12:00:00Z',
            customers: {
                full_name: 'أحمد شاهين',
                phone: '01012345678',
            },
            order_items: [
                {
                    id: 'item-uuid-1',
                    product_id: 'prod-uuid-1',
                    product_name: 'سيروم كولاجين',
                    quantity: 2,
                    unit_price: 500,
                    image_url: 'serum.png',
                }
            ]
        }
    ]

    beforeEach(() => {
        vi.clearAllMocks()
        orderRows.mockResolvedValue(mockOrders)
    })

    it('renders and loads orders list correctly', async () => {
        render(
            <MemoryRouter>
                <OrdersPage />
            </MemoryRouter>
        )

        expect(screen.getByText('جاري تحميل الطلبات من Supabase...')).toBeInTheDocument()

        await waitFor(() => {
            expect(screen.getByText('#MLN-123456')).toBeInTheDocument()
        })

        expect(screen.getByText('أحمد شاهين')).toBeInTheDocument()
        expect(screen.getByText('1000 EGP')).toBeInTheDocument()
    })

    it('updates order status dropdown when transition is successful', async () => {
        updateOrderStatus.mockResolvedValue()

        render(
            <MemoryRouter>
                <OrdersPage />
            </MemoryRouter>
        )

        await waitFor(() => {
            expect(screen.getByText('#MLN-123456')).toBeInTheDocument()
        })

        const select = document.querySelector('select.status-dropdown-badge')
        expect(select.value).toBe('new')

        // Transition status from new to delivered
        fireEvent.change(select, { target: { value: 'delivered' } })

        expect(updateOrderStatus).toHaveBeenCalledWith('order-uuid-1', 'delivered')
        expect(select.value).toBe('delivered')
    })

    it('reverts dropdown value and displays database trigger error on failure', async () => {
        const dbErrorMsg = 'Insufficient stock for product "سيروم كولاجين": requested 2, but only 1 available.'
        updateOrderStatus.mockRejectedValue(new Error(dbErrorMsg))

        render(
            <MemoryRouter>
                <OrdersPage />
            </MemoryRouter>
        )

        await waitFor(() => {
            expect(screen.getByText('#MLN-123456')).toBeInTheDocument()
        })

        const select = document.querySelector('select.status-dropdown-badge')
        expect(select.value).toBe('new')

        // Attempt transition to delivered
        fireEvent.change(select, { target: { value: 'delivered' } })

        await waitFor(() => {
            // Error banner should be populated with trigger error message
            expect(screen.getByText(dbErrorMsg)).toBeInTheDocument()
            // Dropdown value should roll back to original status 'new'
            expect(select.value).toBe('new')
        })
    })

    it('filters orders when status cards are clicked', async () => {
        const multiOrders = [
            {
                id: 'order-1',
                order_number: 'MLN-100',
                status: 'new',
                total_amount: 500,
                customers: { full_name: 'عميل 1' },
            },
            {
                id: 'order-2',
                order_number: 'MLN-200',
                status: 'delivered',
                total_amount: 900,
                customers: { full_name: 'عميل 2' },
            },
        ]
        orderRows.mockResolvedValue(multiOrders)

        render(
            <MemoryRouter>
                <OrdersPage />
            </MemoryRouter>
        )

        await waitFor(() => {
            expect(screen.getByText('#MLN-100')).toBeInTheDocument()
            expect(screen.getByText('#MLN-200')).toBeInTheDocument()
        })

        // Click on 'تم التوصيل' status card
        const deliveredCardText = screen.getAllByText('تم التوصيل').find((el) => el.classList.contains('card-title'))
        const deliveredCard = deliveredCardText.closest('.luxury-dashboard-card')
        fireEvent.click(deliveredCard)

        // Only order MLN-200 should be visible
        expect(screen.getByText('#MLN-200')).toBeInTheDocument()
        expect(screen.queryByText('#MLN-100')).not.toBeInTheDocument()
    })

    it('normalizes Arabic search queries including hamza and status terms', async () => {
        const multiOrders = [
            {
                id: 'order-1',
                order_number: 'MLN-101',
                status: 'processing',
                total_amount: 700,
                customers: { full_name: 'أحمد شاهين' },
            },
            {
                id: 'order-2',
                order_number: 'MLN-102',
                status: 'delivered',
                total_amount: 300,
                customers: { full_name: 'محمود علي' },
            },
        ]
        orderRows.mockResolvedValue(multiOrders)

        render(
            <MemoryRouter>
                <OrdersPage />
            </MemoryRouter>
        )

        await waitFor(() => {
            expect(screen.getByText('#MLN-101')).toBeInTheDocument()
            expect(screen.getByText('#MLN-102')).toBeInTheDocument()
        })

        const searchInput = screen.getByPlaceholderText('البحث في الطلبات...')
        
        // Search using Arabic status label 'قيد التنفيذ'
        fireEvent.change(searchInput, { target: { value: 'قيد التنفيذ' } })
        expect(screen.getByText('#MLN-101')).toBeInTheDocument()
        expect(screen.queryByText('#MLN-102')).not.toBeInTheDocument()

        // Search using unnormalized name 'احمد' for 'أحمد'
        fireEvent.change(searchInput, { target: { value: 'احمد' } })
        expect(screen.getByText('#MLN-101')).toBeInTheDocument()
        expect(screen.queryByText('#MLN-102')).not.toBeInTheDocument()
    })

    it('opens and closes the order details drawer correctly', async () => {
        render(
            <MemoryRouter>
                <OrdersPage />
            </MemoryRouter>
        )

        await waitFor(() => {
            expect(screen.getByText('#MLN-123456')).toBeInTheDocument()
        })

        const detailsBtn = screen.getByRole('button', { name: 'عرض التفاصيل' })
        fireEvent.click(detailsBtn)

        expect(screen.getByText('تفاصيل الطلب')).toBeInTheDocument()
        expect(screen.getByText('المنتجات المشتراة')).toBeInTheDocument()
        expect(screen.getByText('سيروم كولاجين')).toBeInTheDocument()

        const closeBtn = screen.getByRole('button', { name: 'close' })
        fireEvent.click(closeBtn)

        // Wait for drawer to close
        await waitFor(() => {
            const drawerContainer = screen.getByText('تفاصيل الطلب').closest('.product-drawer-container')
            expect(drawerContainer).not.toHaveClass('show')
        })
    })

    it('copies order details and has a WhatsApp link in the drawer', async () => {
        const writeTextMock = vi.fn().mockResolvedValue()
        Object.assign(navigator, {
            clipboard: {
                writeText: writeTextMock,
            },
        })

        const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {})

        render(
            <MemoryRouter>
                <OrdersPage />
            </MemoryRouter>
        )

        await waitFor(() => {
            expect(screen.getByText('#MLN-123456')).toBeInTheDocument()
        })

        const detailsBtn = screen.getByRole('button', { name: 'عرض التفاصيل' })
        fireEvent.click(detailsBtn)

        // Check WhatsApp link
        const whatsappLink = screen.getByRole('link', { name: /مراسلة واتساب/ })
        expect(whatsappLink).toBeInTheDocument()
        expect(whatsappLink.getAttribute('href')).toContain('https://wa.me/201012345678')
        expect(whatsappLink.getAttribute('href')).toContain(encodeURIComponent('MLN-123456'))

        // Check Copy Details button
        const copyBtn = screen.getByRole('button', { name: /نسخ التفاصيل/ })
        fireEvent.click(copyBtn)

        expect(writeTextMock).toHaveBeenCalled()
        const copiedText = writeTextMock.mock.calls[0][0]
        expect(copiedText).toContain('MLN-123456')
        expect(copiedText).toContain('أحمد شاهين')
        expect(copiedText).toContain('شارع المعز')

        alertMock.mockRestore()
    })
})

