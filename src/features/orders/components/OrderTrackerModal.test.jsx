import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { OrderTrackerModal } from './OrderTrackerModal.jsx'
import { getCustomerServiceWhatsApp } from '../../../shared/services/settingsService.js'

vi.mock('../../../shared/services/settingsService.js', () => ({
  getCustomerServiceWhatsApp: vi.fn(),
}))

const mockOrder = {
  id: 'order-12345678',
  order_number: 'MEL-1001',
  status: 'processing',
  placed_at: '2026-07-29T10:00:00Z',
  total_amount: 350,
  shipping_address: 'القاهرة، مصر',
  order_items: [
    {
      id: 'item-1',
      product_id: 'prod-1',
      product_name: 'سيروم فيتامين سي',
      unit_price: 300,
      quantity: 1,
      image_url: 'https://melano.store/serum.jpg',
    },
  ],
}

describe('OrderTrackerModal', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('renders order details and visual tracking step correctly', async () => {
    getCustomerServiceWhatsApp.mockResolvedValue('01001234567')

    render(<OrderTrackerModal order={mockOrder} onClose={vi.fn()} onReorder={vi.fn()} />)

    expect(screen.getByText('تتبع الطلب #MEL-1001')).toBeInTheDocument()
    expect(screen.getByText('قيد التجهيز')).toBeInTheDocument()
    expect(screen.getByText('سيروم فيتامين سي')).toBeInTheDocument()
    expect(screen.getByText('التفاصيل المالية')).toBeInTheDocument()
    expect(screen.getByText('المجموع الفرعي')).toBeInTheDocument()
    expect(screen.getByText('الإجمالي')).toBeInTheDocument()

    const whatsappLink = await screen.findByRole('link', { name: /تحتاج مساعدة/i })
    expect(whatsappLink).toHaveAttribute(
      'href',
      `https://wa.me/201001234567?text=${encodeURIComponent('السلام عليكم، أود الاستفسار عن طلبي رقم: #MEL-1001')}`
    )
  })

  it('triggers onReorder callback when clicking re-order button', async () => {
    getCustomerServiceWhatsApp.mockResolvedValue('01001234567')
    const handleReorder = vi.fn()

    render(<OrderTrackerModal order={mockOrder} onClose={vi.fn()} onReorder={handleReorder} />)

    const reorderBtn = screen.getByRole('button', { name: /إعادة طلب الشحنة/i })
    fireEvent.click(reorderBtn)

    expect(handleReorder).toHaveBeenCalledWith(mockOrder)
  })

  it('renders cancelled state banner when order status is cancelled', async () => {
    getCustomerServiceWhatsApp.mockResolvedValue('01001234567')
    const cancelledOrder = { ...mockOrder, status: 'cancelled' }

    render(<OrderTrackerModal order={cancelledOrder} onClose={vi.fn()} onReorder={vi.fn()} />)

    expect(screen.getByText('هذا الطلب ملغي.')).toBeInTheDocument()
  })
})
