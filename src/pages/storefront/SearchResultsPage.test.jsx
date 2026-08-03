import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import SearchResultsPage from './SearchResultsPage.jsx'
import { searchProducts, activeProductRows } from '../../services/productService.js'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { useCart } from '../../context/CartContext.jsx'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom'

let mockSearchParams = new URLSearchParams('q=no-such-product-xyz')
const mockSetSearchParams = vi.fn()

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    useSearchParams: () => [mockSearchParams, mockSetSearchParams],
    useLocation: () => ({ pathname: '/search', search: '?q=no-such-product-xyz' }),
    useNavigate: () => vi.fn(),
  }
})

vi.mock('../../hooks/useAuthSession.js', () => ({
  useAuthSession: vi.fn(),
}))

vi.mock('../../context/CartContext.jsx', () => ({
  useCart: vi.fn(),
}))

vi.mock('../../services/productService.js', () => ({
  searchProducts: vi.fn(),
  activeProductRows: vi.fn(),
  productCardFromRow: (row) => row,
}))

vi.mock('../../services/searchAnalyticsService.js', () => ({
  recordSearchEventSafely: vi.fn(),
}))

vi.mock('../../services/productAvailabilityService.js', () => ({
  fetchCustomerPhone: vi.fn().mockResolvedValue(''),
  submitAvailabilityRequest: vi.fn(),
}))

describe('SearchResultsPage - Empty Search State & Accessibility', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSearchParams = new URLSearchParams('q=no-such-product-xyz')
    useAuthSession.mockReturnValue({ user: null, isLoadingSession: false })
    useCart.mockReturnValue({ addItem: vi.fn(), addingProductId: null, cartItems: [] })
    activeProductRows.mockResolvedValue([])
    searchProducts.mockResolvedValue([])
  })

  it('renders the empty-search heading with exact Arabic text and spacing around guillemets', async () => {
    render(
      <MemoryRouter>
        <SearchResultsPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(searchProducts).toHaveBeenCalledWith('no-such-product-xyz')
    })

    const heading = await screen.findByRole('heading', {
      name: 'لا توجد نتائج مطابقة لـ « no-such-product-xyz »',
    })
    expect(heading).toBeInTheDocument()
    expect(heading.textContent).toBe('لا توجد نتائج مطابقة لـ « no-such-product-xyz »')
  })

  it('hides the empty-search icon from accessibility text extraction via aria-hidden', async () => {
    const { container } = render(
      <MemoryRouter>
        <SearchResultsPage />
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(searchProducts).toHaveBeenCalledWith('no-such-product-xyz')
    })

    const emptyContainer = container.querySelector('.search-results-empty')
    expect(emptyContainer).toBeInTheDocument()

    const iconSpan = emptyContainer.querySelector('.material-symbols-outlined')
    expect(iconSpan).toBeInTheDocument()
    expect(iconSpan).toHaveAttribute('aria-hidden', 'true')
    expect(iconSpan.textContent).toBe('search_off')

    const heading = emptyContainer.querySelector('h2')
    expect(heading.textContent).toBe('لا توجد نتائج مطابقة لـ « no-such-product-xyz »')
    expect(heading.textContent).not.toContain('search_off')
  })
})
