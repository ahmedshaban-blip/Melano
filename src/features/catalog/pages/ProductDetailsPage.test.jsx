import { describe, it, expect, vi, beforeEach } from 'vitest'
import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import ProductDetailsPage from './ProductDetailsPage.jsx'
import { productRow, activeProductRows } from '../services/productService.js'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom'

vi.mock('../components/ProductCard.jsx', () => ({
  ProductCard: ({ product }) => React.createElement('article', { 'data-testid': 'related-product-card' }, product.title),
}))

// Mock react-router-dom with actual component rendering preserved
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    useParams: () => ({ productId: 'prod-123' }),
    useNavigate: () => mockNavigate,
  }
})

vi.mock('../services/productService.js', () => ({
  productRow: vi.fn(),
  activeProductRows: vi.fn(),
  formatCurrency: (val) => `${val} EGP`,
  productImageUrlFallback: () => 'fallback-img.png',
  productCardFromRow: (row) => ({
    id: row.id,
    brand: row.brand,
    title: row.title,
    price: row.price,
    imageUrl: row.image_urls?.[0] || 'fallback-img.png',
  }),
}))

describe('ProductDetailsPage', () => {
  const mockProduct = {
    id: 'prod-123',
    title: 'سيروم الذهب الفاخر',
    category: 'العناية بالبشرة',
    brand: 'ميلانو هيريتدج',
    description: 'سيروم غني بذهب عيار 24 لترطيب ونضارة البشرة.',
    price: 500,
    original_price: 600,
    quantity: 15,
    collection: 'مجموعة الذهب',
    status: 'نشط',
    tags: ['جديد', 'فاخر'],
    image_urls: ['gold-serum.png'],
  }

  beforeEach(() => {
    vi.clearAllMocks()
    productRow.mockResolvedValue(mockProduct)
    activeProductRows.mockResolvedValue([])
  })

  it('renders product details correctly when product is loaded', async () => {
    render(
      <MemoryRouter>
        <ProductDetailsPage />
      </MemoryRouter>
    )

    // Verify loading spinner first
    expect(screen.getByText('جاري تحميل تفاصيل المنتج...')).toBeInTheDocument()

    // Wait for the details to be rendered
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'سيروم الذهب الفاخر', level: 1 })).toBeInTheDocument()
    })

    // Verify brand, categories, description, SKU, collection, tags, stock level
    expect(screen.getByText('الفئة: العناية بالبشرة')).toBeInTheDocument()
    expect(screen.getByText('المجموعة: مجموعة الذهب')).toBeInTheDocument()
    expect(screen.getByText('#جديد')).toBeInTheDocument()
    expect(screen.getByText('#فاخر')).toBeInTheDocument()
    expect(screen.getByText('متوفر في المخزون')).toBeInTheDocument()
    expect(screen.getByText('500 EGP')).toBeInTheDocument()
    expect(screen.getByText('600 EGP')).toBeInTheDocument()
    expect(screen.getByText('سيروم غني بذهب عيار 24 لترطيب ونضارة البشرة.')).toBeInTheDocument()

    // Verify sizes and reviews sections are NOT rendered
    expect(screen.queryByText('الحجم')).not.toBeInTheDocument()
    expect(screen.queryByText('طقوس الجمال اليومية')).not.toBeInTheDocument()
    expect(screen.queryByText('تقييمات العملاء')).not.toBeInTheDocument()
  })

  it('displays in-page unavailable error when product does not exist or status is not active', async () => {
    productRow.mockResolvedValue({ ...mockProduct, status: 'مسودة' })

    render(
      <MemoryRouter>
        <ProductDetailsPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('عذراً، لم نتمكن من العثور على المنتج')).toBeInTheDocument()
    })
  })

  it('enforces quantity selection boundaries based on stock level', async () => {
    render(
      <MemoryRouter>
        <ProductDetailsPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'سيروم الذهب الفاخر', level: 1 })).toBeInTheDocument()
    })

    const input = screen.getByLabelText('الكمية المطلوب شراؤها')
    expect(input.value).toBe('1')

    const removeButton = screen.getByLabelText('تقليل الكمية')
    const addButton = screen.getByLabelText('زيادة الكمية')

    // At quantity = 1, decrease button should be disabled
    expect(removeButton).toBeDisabled()
    expect(addButton).not.toBeDisabled()

    // Increase quantity to 2
    fireEvent.click(addButton)
    expect(input.value).toBe('2')
    expect(removeButton).not.toBeDisabled()

    // Decrease quantity back to 1
    fireEvent.click(removeButton)
    expect(input.value).toBe('1')
    expect(removeButton).toBeDisabled()

    // Change input value directly below 1
    fireEvent.change(input, { target: { value: '0' } })
    expect(input.value).toBe('1')

    // Change input value directly to max stock (15)
    fireEvent.change(input, { target: { value: '15' } })
    expect(input.value).toBe('15')
    // At the ceiling the `+` is aria-disabled (it stays clickable so it can
    // explain the limit via the toast instead of doing nothing silently).
    expect(addButton).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByText('لقد حددت أقصى كمية متوفرة في مخزوننا حالياً.')).toBeInTheDocument()

    // Change input value directly above stock
    fireEvent.change(input, { target: { value: '20' } })
    expect(input.value).toBe('15')
    expect(addButton).toHaveAttribute('aria-disabled', 'true')
  })

  it('raises a transient stock toast when the stepper exceeds the stock', async () => {
    // Stock is 15 in the shared fixture; drive to the ceiling and one past it.
    render(
      <MemoryRouter>
        <ProductDetailsPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'سيروم الذهب الفاخر', level: 1 })).toBeInTheDocument()
    })

    const input = screen.getByLabelText('الكمية المطلوب شراؤها')
    fireEvent.change(input, { target: { value: '15' } })
    expect(input.value).toBe('15')

    // At the ceiling, pushing one more raises the shared stock toast — the same
    // component and message the cart uses — rather than only the quiet inline
    // hint, which never disappeared and was easy to miss on a phone.
    const addButton = screen.getByLabelText('زيادة الكمية')
    fireEvent.click(addButton)

    expect(input.value).toBe('15')
    expect(screen.getByRole('alert')).toHaveTextContent('العدد المطلوب اكبر من المتوفر حاليا')
  })

  it('handles out of stock product correctly', async () => {    productRow.mockResolvedValue({ ...mockProduct, quantity: 0 })

    render(
      <MemoryRouter>
        <ProductDetailsPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'سيروم الذهب الفاخر', level: 1 })).toBeInTheDocument()
    })

    expect(screen.getAllByText('نفد من المخزون').length).toBeGreaterThan(0)

    // Add to cart button should be disabled and read "نفد من المخزون"
    const cartButton = screen.getByRole('button', { name: /نفد من المخزون/ })
    expect(cartButton).toBeDisabled()

    // Steppers should be disabled
    expect(screen.getByLabelText('الكمية المطلوب شراؤها')).toBeDisabled()
    expect(screen.getByLabelText('زيادة الكمية')).toBeDisabled()
    expect(screen.getByLabelText('تقليل الكمية')).toBeDisabled()
  })

  it('handles low stock (less than 5) correctly', async () => {
    productRow.mockResolvedValue({ ...mockProduct, quantity: 3 })

    render(
      <MemoryRouter>
        <ProductDetailsPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'سيروم الذهب الفاخر', level: 1 })).toBeInTheDocument()
    })

    expect(screen.getByText('مخزون محدود للغاية: متبقي 3 قطع فقط!')).toBeInTheDocument()
  })

  it('supports adding product to cart with dynamic feedback', async () => {
    const handleAddToCartClick = vi.fn()
    render(
      <MemoryRouter>
        <ProductDetailsPage commerce={{ handleAddToCartClick }} />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'سيروم الذهب الفاخر', level: 1 })).toBeInTheDocument()
    })

    const cartButton = screen.getByRole('button', { name: /أضف إلى السلة/ })
    fireEvent.click(cartButton)

    expect(handleAddToCartClick).toHaveBeenCalledWith(expect.objectContaining({ id: 'prod-123' }), 1, { toggleExisting: false })
  })

  it('supports toggling product in wishlist', async () => {
    const handleWishlistClick = vi.fn()
    const { rerender } = render(
      <MemoryRouter>
        <ProductDetailsPage commerce={{ handleWishlistClick, wishlistProductIdSet: new Set() }} />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'سيروم الذهب الفاخر', level: 1 })).toBeInTheDocument()
    })

    const wishlistButton = screen.getByRole('button', { name: /إضافة سيروم الذهب الفاخر إلى المفضلة/ })
    expect(wishlistButton).toBeInTheDocument()

    fireEvent.click(wishlistButton)

    expect(handleWishlistClick).toHaveBeenCalledWith(expect.objectContaining({ id: 'prod-123' }), { optimistic: true })

    rerender(
      <MemoryRouter>
        <ProductDetailsPage commerce={{ handleWishlistClick, wishlistProductIdSet: new Set(['prod-123']) }} />
      </MemoryRouter>
    )

    // Verify it updates to wishlisted state with exact accessible removal name
    const activeWishlistButton = screen.getByRole('button', { name: 'حذف سيروم الذهب الفاخر من المفضلة' })
    expect(activeWishlistButton).toBeInTheDocument()
    expect(activeWishlistButton).toHaveAttribute('aria-pressed', 'true')
  })

  it('keeps responsive hook elements present for breadcrumbs, actions, and related products', async () => {
    const longTitleProduct = {
      ...mockProduct,
      title: 'سيروم الذهب الفاخر بتركيبة مرطبة ومغذية تمنح البشرة إشراقة ناعمة ولمسة مخملية تدوم طويلاً',
    }

    productRow.mockResolvedValue(longTitleProduct)
    activeProductRows.mockResolvedValue([
      {
        id: 'related-1',
        title: 'منتج مشابه 1',
        brand: 'ميلانو',
        price: 320,
        image_urls: ['related-1.png'],
      },
      {
        id: 'related-2',
        title: 'منتج مشابه 2',
        brand: 'ميلانو',
        price: 350,
        image_urls: ['related-2.png'],
      },
    ])

    const { container } = render(
      <MemoryRouter>
        <ProductDetailsPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: longTitleProduct.title, level: 1 })).toBeInTheDocument()
    })

    const breadcrumbs = container.querySelector('.product-breadcrumbs')
    expect(breadcrumbs).toBeInTheDocument()
    expect(breadcrumbs?.querySelector('.current')).toHaveTextContent(longTitleProduct.title)

    const actionRow = container.querySelector('.stepper-row')
    expect(actionRow).toBeInTheDocument()
    expect(actionRow?.querySelector('.quantity-stepper')).toBeInTheDocument()
    expect(actionRow?.querySelector('.add-to-cart-btn')).toBeInTheDocument()

    const relatedGrid = container.querySelector('.related-grid')
    expect(relatedGrid).toBeInTheDocument()
    expect(screen.getAllByTestId('related-product-card')).toHaveLength(2)
  })
})
