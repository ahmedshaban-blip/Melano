import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { OrderTrackerModal } from './OrderTrackerModal.jsx'
import { orderFromRow } from '../services/orderService.js'
import { formatCurrency } from '../../catalog/index.js'
import { getCustomerServiceWhatsApp } from '../../../shared/services/settingsService.js'

vi.mock('../../../shared/services/settingsService.js', () => ({
  getCustomerServiceWhatsApp: vi.fn(),
}))

const PLACED_AT = '2026-07-29T10:00:00Z'
const ORDER_NUMBER = 'MEL-2026-0001'

/**
 * Raw `orders` row exactly as Supabase returns it (with the `customers` and
 * `order_items` joins `orderRows()` / `getOrCreateCustomerProfile()` select),
 * i.e. the input `orderFromRow` is documented to take.
 */
function rawOrderRow(overrides = {}) {
  return {
    id: 'b7f0c3a2-1d4e-4a91-9a2f-6c1e0d5b8f77',
    order_number: ORDER_NUMBER,
    status: 'processing',
    placed_at: PLACED_AT,
    created_at: PLACED_AT,
    total_amount: 350,
    shipping_address: 'القاهرة، مصر',
    payment_method: 'cash',
    subtotal_amount: 250,
    shipping_fee: 100,
    cod_fee: 0,
    discount_amount: 0,
    customers: { full_name: 'سارة أحمد', phone: '201001234567', avatar_initials: 'سا' },
    order_items: [
      {
        id: 'item-1',
        product_id: 'prod-1',
        product_name: 'سيروم فيتامين سي',
        unit_price: 250,
        quantity: 1,
        image_url: 'https://melano.store/serum.jpg',
      },
    ],
    ...overrides,
  }
}

/**
 * The production contract: the `orderFromRow` view model. Built by calling the
 * real mapper so the fixture can never drift back to the raw-row shape the
 * modal is not actually given in the app.
 */
function viewOrder(rowOverrides = {}, index = 0) {
  return orderFromRow(rawOrderRow(rowOverrides), index)
}

function headerText(container) {
  return container.querySelector('.order-details-modal__header').textContent
}

describe('OrderTrackerModal', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('renders order details and visual tracking step correctly', async () => {
    getCustomerServiceWhatsApp.mockResolvedValue('01001234567')
    const order = viewOrder()

    render(<OrderTrackerModal order={order} onClose={vi.fn()} onReorder={vi.fn()} />)

    expect(screen.getByRole('heading', { name: `تتبع الطلب #${ORDER_NUMBER}` })).toBeInTheDocument()
    expect(screen.getByText(`#${ORDER_NUMBER}`)).toBeInTheDocument()
    expect(screen.getByText('قيد التجهيز')).toBeInTheDocument()
    expect(screen.getByText('سيروم فيتامين سي')).toBeInTheDocument()
    expect(screen.getByText('التفاصيل المالية')).toBeInTheDocument()
    expect(screen.getByText('المجموع الفرعي')).toBeInTheDocument()
    expect(screen.getByText('الإجمالي')).toBeInTheDocument()

    const whatsappLink = await screen.findByRole('link', { name: /تحتاج مساعدة/i })
    expect(whatsappLink).toHaveAttribute(
      'href',
      `https://wa.me/201001234567?text=${encodeURIComponent(`السلام عليكم، أود الاستفسار عن طلبي رقم: #${ORDER_NUMBER}`)}`
    )
  })

  it('renders the full order number instead of truncating the view-model id', async () => {
    getCustomerServiceWhatsApp.mockResolvedValue('01001234567')
    // Guards the fixture itself: the regression only means anything for an
    // order number longer than the 8 characters the old code kept.
    expect(ORDER_NUMBER.length).toBeGreaterThan(8)

    render(<OrderTrackerModal order={viewOrder()} onClose={vi.fn()} onReorder={vi.fn()} />)

    expect(screen.getByRole('heading', { name: `تتبع الطلب #${ORDER_NUMBER}` })).toBeInTheDocument()
    // The number renders inside an RTL-isolating <span>; the truncation guard
    // therefore checks the span text, not the combined heading text.
    expect(screen.queryByText(`#${ORDER_NUMBER.slice(0, 8)}`)).not.toBeInTheDocument()
  })

  it('keeps the 1-click re-order button enabled for a view-model order', async () => {
    getCustomerServiceWhatsApp.mockResolvedValue('01001234567')
    const handleReorder = vi.fn()
    const order = viewOrder()

    render(<OrderTrackerModal order={order} onClose={vi.fn()} onReorder={handleReorder} />)

    const reorderBtn = screen.getByRole('button', { name: /إعادة طلب الشحنة/i })
    expect(reorderBtn).toBeEnabled()
    fireEvent.click(reorderBtn)

    expect(handleReorder).toHaveBeenCalledWith(order)
  })

  it('renders the shipping address carried by the view model', async () => {
    getCustomerServiceWhatsApp.mockResolvedValue('01001234567')

    render(<OrderTrackerModal order={viewOrder()} onClose={vi.fn()} onReorder={vi.fn()} />)

    expect(screen.getByText('القاهرة، مصر')).toBeInTheDocument()
    expect(screen.queryByText('غير محدد')).not.toBeInTheDocument()
  })

  it('renders a real order date instead of "Invalid Date"', async () => {
    getCustomerServiceWhatsApp.mockResolvedValue('01001234567')
    const expectedDate = new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(PLACED_AT))

    const { container } = render(
      <OrderTrackerModal order={viewOrder()} onClose={vi.fn()} onReorder={vi.fn()} />
    )

    expect(headerText(container)).not.toMatch(/Invalid Date/)
    expect(headerText(container)).toContain(expectedDate)
  })

  it('falls back to the pre-formatted view-model date when no timestamp exists', async () => {
    getCustomerServiceWhatsApp.mockResolvedValue('01001234567')
    const rowWithoutDates = { ...rawOrderRow() }
    delete rowWithoutDates.placed_at
    delete rowWithoutDates.created_at

    const { container } = render(
      <OrderTrackerModal
        order={orderFromRow(rowWithoutDates)}
        onClose={vi.fn()}
        onReorder={vi.fn()}
      />
    )

    expect(headerText(container)).not.toMatch(/Invalid Date/)
    expect(headerText(container)).toContain('تاريخ غير معروف')
  })

  it('formats each line total exactly once', async () => {
    getCustomerServiceWhatsApp.mockResolvedValue('01001234567')

    const { container } = render(
      <OrderTrackerModal order={viewOrder()} onClose={vi.fn()} onReorder={vi.fn()} />
    )

    // `item.price` is already `formatCurrency(unit_price * quantity)`; the list
    // renders the financials line total, so a second format would nest the
    // currency symbol inside the amount and break this exact comparison.
    const [lineTotal] = container.querySelectorAll('.order-details-item__total')
    expect(lineTotal.textContent).toBe(formatCurrency(250))
  })

  it('renders cancelled state banner when order status is cancelled', async () => {
    getCustomerServiceWhatsApp.mockResolvedValue('01001234567')
    const cancelledOrder = { ...viewOrder(), status: 'cancelled' }

    render(<OrderTrackerModal order={cancelledOrder} onClose={vi.fn()} onReorder={vi.fn()} />)

    expect(screen.getByText('هذا الطلب ملغي.')).toBeInTheDocument()
  })
})
