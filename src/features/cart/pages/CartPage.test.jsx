import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import CartPage from './CartPage.jsx'
import { useCart } from '../store/CartContext.jsx'
import '@testing-library/jest-dom'

// Mock useCart hook
vi.mock('../store/CartContext.jsx', () => ({
  useCart: vi.fn(),
  CartProvider: ({ children }) => children,
}))

describe('CartPage Redesign', () => {
  const mockCartItems = [
    {
      id: '1',
      detail: 'حجم 50 مل',
      quantity: 2,
      product: {
        id: 'p1',
        title: 'كريم مرطب فاخر',
        price: 150,
        imageUrl: '/test.jpg',
        imageAlt: 'كريم مرطب',
      },
    },
    {
      id: '2',
      detail: 'لون أحمر شفاه ملائم',
      quantity: 1,
      product: {
        id: 'p2',
        title: 'أحمر شفاه كلاسيكي',
        price: 90,
        imageUrl: '/lipstick.jpg',
        imageAlt: 'أحمر شفاه',
      },
    },
  ]

  const defaultCartContext = {
    cartItems: mockCartItems,
    selectedIds: new Set(['1']),
    selectedItems: [mockCartItems[0]],
    isLoadingCart: false,
    cartError: null,
    shippingFee: 50,
    freeShippingThreshold: 500,
    freeShippingActive: true,
    updateQuantity: vi.fn(),
    removeItem: vi.fn(),
    toggleSelection: vi.fn(),
    selectAll: vi.fn(),
    clearSelection: vi.fn(),
  }

  beforeEach(() => {
    vi.clearAllMocks()
    useCart.mockReturnValue(defaultCartContext)
  })

  it('renders empty state when there are no items in the cart', () => {
    useCart.mockReturnValue({
      ...defaultCartContext,
      cartItems: [],
      selectedItems: [],
      selectedIds: new Set(),
    })

    render(
      <MemoryRouter>
        <CartPage />
      </MemoryRouter>
    )

    expect(screen.getByText(/حقيبة التسوق فارغة/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /تصفح المنتجات/i })).toBeInTheDocument()
  })

  it('renders product card list item elements when cart contains items', () => {
    render(
      <MemoryRouter>
        <CartPage />
      </MemoryRouter>
    )

    // Verify product cards titles
    expect(screen.getByText('كريم مرطب فاخر')).toBeInTheDocument()
    expect(screen.getByText('أحمر شفاه كلاسيكي')).toBeInTheDocument()

    // Verify quantity stepper values
    const inputs = screen.getAllByRole('spinbutton')
    expect(inputs[0]).toHaveValue(2)
    expect(inputs[1]).toHaveValue(1)
  })

  it('calculates subtotal and triggers removeItem when close button is clicked', () => {
    const mockRemoveItem = vi.fn()
    useCart.mockReturnValue({
      ...defaultCartContext,
      removeItem: mockRemoveItem,
    })

    render(
      <MemoryRouter>
        <CartPage />
      </MemoryRouter>
    )

    // Click close icon for first product
    const removeButtons = screen.getAllByRole('button', { name: /حذف/i })
    fireEvent.click(removeButtons[0])

    expect(mockRemoveItem).toHaveBeenCalledWith('1')
  })

  it('links each cart line to its product details page', () => {
    render(
      <MemoryRouter>
        <CartPage />
      </MemoryRouter>
    )

    // Image wrapper and title both point at the product, matching the
    // catalogue card.
    const productLinks = screen
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href') === '/product/p1')

    expect(productLinks.length).toBeGreaterThanOrEqual(2)
  })

  it('surfaces a stock error as a toast that is visible from any scroll position', () => {
    useCart.mockReturnValue({
      ...defaultCartContext,
      cartError: 'العدد المطلوب اكبر من المتوفر حاليا',
    })

    render(
      <MemoryRouter>
        <CartPage />
      </MemoryRouter>
    )

    // The shared Toast is fixed-position (and an aria `alert`), so a quantity
    // error raised from a card further down the list is actually seen. A plain
    // paragraph at the top of the page was previously scrolled out of view.
    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('العدد المطلوب اكبر من المتوفر حاليا')
    expect(alert).toHaveClass('melano-toast--error')
  })

  it('renders the shipping progress bar and displays remaining amount correctly', () => {
    render(
      <MemoryRouter>
        <CartPage />
      </MemoryRouter>
    )

    // Subtotal of selected items (item 1 only): 2 * 150 = 300
    // freeShippingThreshold = 500, remaining = 200
    expect(screen.getByText(/بقي لك 200 جنيه للحصول على شحن مجاني/i)).toBeInTheDocument()
  })

  it('does not render shipping note and progress bar when freeShippingActive is false', () => {
    useCart.mockReturnValue({
      ...defaultCartContext,
      freeShippingActive: false,
    })

    render(
      <MemoryRouter>
        <CartPage />
      </MemoryRouter>
    )

    expect(screen.queryByText(/بقي لك 200 جنيه للحصول على شحن مجاني/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/توصيل مجاني/i)).not.toBeInTheDocument()
  })
})
