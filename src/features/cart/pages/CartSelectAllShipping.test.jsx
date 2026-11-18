import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import CartPage from './CartPage.jsx'
import { CartProvider } from '../store/CartContext.jsx'
import '@testing-library/jest-dom'

// Regression coverage for the reported asymmetry: selecting one card showed the
// Supabase shipping fee, but "select all" made the shipping row read as an
// unlabelled zero.
//
// Cause: selecting every line raises the subtotal past the free-shipping
// threshold, so the fee correctly becomes 0 — but the summary row rendered
// `formatCurrency(0)` = "٠٫٠٠ ج.م." under the shipping label with no hint that
// the zero meant *free*. A bare zero in a money row reads as a missing or
// broken value, not as a benefit, and it is the exact opposite of the
// celebratory "لقد حصلت على شحن مجاني" note sitting below it.
//
// The zero is now labelled "مجاني" only when a selection earned it; an empty
// selection keeps the plain ٠٫٠٠ figure (covered in
// CartEmptySelectionShipping.test.jsx).
//
// These are integration tests: they drive the real CartProvider so the
// threshold math is exercised, not stubbed the way CartPage.test.jsx does.

vi.mock('../../auth/hooks/index.js', () => {
  const user = { id: 'u1' }
  return { useAuthSession: () => ({ isLoadingSession: false, user }) }
})

const makeItem = (id, title, price) => ({
  id,
  productId: `p${id}`,
  quantity: 1,
  selected: false,
  product: {
    id: `p${id}`,
    title,
    brand: 'ميلانو',
    price,
    imageUrl: '/a.jpg',
    imageAlt: title,
    quantity: 10,
  },
})

vi.mock('../services/cartService.js', () => ({
  fetchCartItems: vi.fn(async () => [
    makeItem('1', 'منتج أول', 100),
    makeItem('2', 'منتج ثاني', 100),
  ]),
  fetchStorefrontSettings: vi.fn(async () => ({
    shippingFee: 35,
    freeShippingThreshold: 250,
    freeShippingActive: true,
  })),
  addCartItem: vi.fn(),
  clearCart: vi.fn(),
  removeCartItem: vi.fn(),
  setCartItemSelection: vi.fn(async () => {}),
  updateCartItemQuantity: vi.fn(),
}))

function shippingRow() {
  return screen.getByText('مصاريف الشحن').closest('.shopping-cart-summary__row')
}

async function renderCart() {
  render(
    <MemoryRouter>
      <CartProvider>
        <CartPage />
      </CartProvider>
    </MemoryRouter>,
  )
  expect(await screen.findByText('منتج أول')).toBeInTheDocument()
}

describe('cart shipping row under the free-shipping threshold', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows the Supabase fee when a single item is selected below the threshold', async () => {
    await renderCart()

    await act(async () => {
      fireEvent.click(screen.getAllByRole('checkbox')[0])
    })

    // 100 EGP subtotal < 250 threshold, so the flat 35 EGP fee applies.
    expect(shippingRow().textContent).toContain('٣٥')
  })

  it('labels a zero fee as free instead of showing a bare zero', async () => {
    // Threshold low enough that selecting both lines crosses it.
    const { fetchStorefrontSettings } = await import('../services/cartService.js')
    fetchStorefrontSettings.mockResolvedValueOnce({
      shippingFee: 35,
      freeShippingThreshold: 150,
      freeShippingActive: true,
    })

    await renderCart()

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /تحديد الكل/i }))
    })

    const text = shippingRow().textContent
    // The row must say "free" — a bare ٠٫٠٠ in a money row reads as a bug.
    expect(text).toMatch(/مجاني/)
    expect(text).not.toContain('٠٫٠٠')
  })
})
