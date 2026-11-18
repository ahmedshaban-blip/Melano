import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import CartPage from './CartPage.jsx'
import { CartProvider } from '../store/CartContext.jsx'
import { fetchCartItems } from '../services/cartService.js'
import '@testing-library/jest-dom'

// Regression coverage for "the cart prices shipping with nothing selected".
// Rendered through the real CartProvider so the shipping math is exercised end
// to end; `CartPage.test.jsx` stubs `useCart` outright and so cannot see it.

vi.mock('../../auth/hooks/index.js', () => ({
  useAuthSession: () => ({ isLoadingSession: false, user: { id: 'u1' } }),
}))

vi.mock('../services/cartService.js', () => ({
  fetchCartItems: vi.fn(async () => [
    {
      id: '1',
      productId: 'p1',
      quantity: 1,
      selected: false,
      product: { id: 'p1', title: 'كريم مرطب فاخر', brand: 'ميلانو', price: 150, imageUrl: '/a.jpg', imageAlt: 'a', quantity: 10 },
    },
  ]),
  fetchStorefrontSettings: vi.fn(async () => ({
    shippingFee: 35,
    freeShippingThreshold: 250,
    freeShippingActive: true,
  })),
  addCartItem: vi.fn(),
  clearCart: vi.fn(),
  removeCartItem: vi.fn(),
  setCartItemSelection: vi.fn(),
  updateCartItemQuantity: vi.fn(),
}))

describe('cart summary shipping fee with an empty selection', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows zero shipping when no cart line is selected', async () => {
    render(
      <MemoryRouter>
        <CartProvider>
          <CartPage />
        </CartProvider>
      </MemoryRouter>,
    )

    // Wait for the cart to load with its recalled (unselected) line.
    expect(await screen.findByText('كريم مرطب فاخر')).toBeInTheDocument()

    await waitFor(() => {
      const shippingRow = screen
        .getByText('مصاريف الشحن')
        .closest('.shopping-cart-summary__row')
      expect(shippingRow).not.toBeNull()
      // Nothing selected is not "free shipping" — there is no order yet — so the
      // row keeps the ordinary zero money figure instead of "مجاني".
      expect(shippingRow.textContent).toContain('٠٫٠٠')
      expect(shippingRow.textContent).not.toContain('مجاني')
      expect(shippingRow.textContent).not.toContain('٣٥')
    })
  })

  it('keeps a deselected line deselected after reload', async () => {
    fetchCartItems.mockResolvedValueOnce([
      {
        id: '1',
        productId: 'p1',
        quantity: 1,
        selected: false,
        product: { id: 'p1', title: 'كريم مرطب فاخر', brand: 'ميلانو', price: 150, imageUrl: '/a.jpg', imageAlt: 'a', quantity: 10 },
      },
    ])

    render(
      <MemoryRouter>
        <CartProvider>
          <CartPage />
        </CartProvider>
      </MemoryRouter>,
    )

    const checkbox = await screen.findByRole('checkbox')
    expect(checkbox).not.toBeChecked()
  })
})
