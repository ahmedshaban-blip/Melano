import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import OffersPage from './OffersPage.jsx'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { useCart } from '../../context/CartContext.jsx'
import { useAuthInterception } from '../../context/AuthBarrierContext.jsx'
import { activeProductRows } from '../../services/productService.js'
import { wishlistProductIds } from '../../services/wishlistService.js'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom'

// Mock react-router-dom with searchParams and useNavigate mocked
const mockNavigate = vi.fn()
let mockSearchParams = new URLSearchParams()
const mockSetSearchParams = vi.fn((newParams) => {
  mockSearchParams = new URLSearchParams(newParams)
})

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useSearchParams: () => [mockSearchParams, mockSetSearchParams],
  }
})

vi.mock('../../hooks/useAuthSession.js', () => ({
  useAuthSession: vi.fn(),
}))

vi.mock('../../context/CartContext.jsx', () => ({
  useCart: vi.fn(),
}))

vi.mock('../../context/AuthBarrierContext.jsx', () => ({
  useAuthInterception: vi.fn(),
}))

vi.mock('../../services/productService.js', () => ({
  activeProductRows: vi.fn(),
  formatCurrency: (val) => `${val} EGP`,
  productImageUrlFallback: () => 'fallback-img.png',
  productCardFromRow: (row) => ({
    id: row.id,
    brand: row.brand,
    title: row.title,
    price: row.price,
    originalPrice: row.original_price,
    imageUrl: row.image_urls?.[0] || 'fallback-img.png',
  }),
}))

vi.mock('../../services/wishlistService.js', () => ({
  addWishlistItem: vi.fn(),
  wishlistProductIds: vi.fn(),
}))

describe('OffersPage', () => {
  const mockUser = { id: 'user-123', email: 'test@example.com' }
  const mockProducts = [
    {
      id: 'prod-1',
      title: 'سيروم الذهب الفاخر',
      category: 'العناية بالبشرة',
      brand: 'ميلانو هيريتدج',
      price: 500,
      original_price: 600, // Has discount
      status: 'نشط',
      image_urls: ['gold-serum.png'],
    },
    {
      id: 'prod-2',
      title: 'مرطب عادي للوجه',
      category: 'العناية بالبشرة',
      brand: 'ميلانو هيريتدج',
      price: 300,
      original_price: null, // No discount
      status: 'نشط',
      image_urls: ['moisturizer.png'],
    },
    {
      id: 'prod-3',
      title: 'عطر الفخامة',
      category: 'عطور',
      brand: 'ميلانو هيريتدج',
      price: 800,
      original_price: 1000, // Has discount
      status: 'نشط',
      image_urls: ['perfume.png'],
    }
  ]

  const mockCart = {
    addItem: vi.fn(),
    cartItems: [],
    addingProductId: null,
  }

  const mockAuthInterception = {
    handleAction: vi.fn((type, prod, cb) => cb()),
  }

  let observerCallback
  beforeEach(() => {
    vi.clearAllMocks()
    mockSearchParams = new URLSearchParams()
    useAuthSession.mockReturnValue({ isLoadingSession: false, user: mockUser })
    useCart.mockReturnValue(mockCart)
    useAuthInterception.mockReturnValue(mockAuthInterception)
    activeProductRows.mockResolvedValue(mockProducts)
    wishlistProductIds.mockResolvedValue([])

    // Mock IntersectionObserver
    window.IntersectionObserver = class {
      constructor(callback) {
        observerCallback = callback
      }
      observe = vi.fn()
      unobserve = vi.fn()
      disconnect = vi.fn()
    }
  })

  it('renders loading state initially', async () => {
    render(
      <MemoryRouter>
        <OffersPage />
      </MemoryRouter>
    )

    expect(screen.getByText('جاري تحميل العروض الحصرية...')).toBeInTheDocument()
  })

  it('renders only products that have discounts', async () => {
    render(
      <MemoryRouter>
        <OffersPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('سيروم الذهب الفاخر')).toBeInTheDocument()
    })

    expect(screen.getByText('عطر الفخامة')).toBeInTheDocument()
    expect(screen.queryByText('مرطب عادي للوجه')).not.toBeInTheDocument() // Since it has no discount
  })

  it('renders empty state when there are no discounted products', async () => {
    activeProductRows.mockResolvedValue([
      {
        id: 'prod-2',
        title: 'مرطب عادي للوجه',
        category: 'العناية بالبشرة',
        brand: 'ميلانو هيريتدج',
        price: 300,
        original_price: null,
        status: 'نشط',
      }
    ])

    render(
      <MemoryRouter>
        <OffersPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('لا توجد تخفيضات مطابقة حالياً')).toBeInTheDocument()
    })
  })

  it('updates URL search parameters when selecting a category checkbox', async () => {
    render(
      <MemoryRouter>
        <OffersPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(screen.getByText('سيروم الذهب الفاخر')).toBeInTheDocument()
    })

    // Find the category checkbox for "العناية بالبشرة"
    const checkbox = screen.getByLabelText('العناية بالبشرة')
    fireEvent.click(checkbox)

    expect(mockSetSearchParams).toHaveBeenCalledWith(
      expect.objectContaining({ category: 'العناية بالبشرة' })
    )
  })

  it('renders the Infinite Scroll pagination and loads more on scroll intersection', async () => {
    // Generate 7 discounted products (limit is 6 per page)
    const sevenDiscounted = Array.from({ length: 7 }, (_, idx) => ({
      id: `prod-${idx + 1}`,
      title: `منتج عرض ${idx + 1}`,
      category: 'العناية بالبشرة',
      brand: 'ميلانو هيريتدج',
      price: 100,
      original_price: 150,
      status: 'نشط',
    }))
    activeProductRows.mockResolvedValue(sevenDiscounted)

    render(
      <MemoryRouter>
        <OffersPage />
      </MemoryRouter>
    )

    // Wait for load
    await waitFor(() => {
      expect(screen.getByText('منتج عرض 1')).toBeInTheDocument()
    })

    // Progress text should show "أنتِ تشاهدين 6 من أصل 7 عرضاً"
    expect(screen.getByText('أنتِ تشاهدين 6 من أصل 7 عرضاً')).toBeInTheDocument()

    // Trigger the IntersectionObserver callback with intersecting = true
    expect(observerCallback).toBeDefined()
    observerCallback([{ isIntersecting: true }])

    // Should call mockSetSearchParams with page: 2
    expect(mockSetSearchParams).toHaveBeenCalledWith(
      expect.objectContaining({ page: 2 })
    )
  })
})
