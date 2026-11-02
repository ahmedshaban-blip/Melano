import { fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { SearchResultsContent, SEARCH_RESULTS_PAGE_SIZE } from './SearchResultsContent.jsx'

vi.mock('../../../catalog/index.js', () => ({
  productCardFromRow: (row) => row,
  ProductCard: ({ product }) => <div data-testid="product-card">{product.title}</div>,
}))

function LocationProbe() {
  return <output data-testid="location-search">{useLocation().search}</output>
}

function products(count) {
  return Array.from({ length: count }, (_, index) => ({ id: `p-${index + 1}`, title: `Product ${index + 1}` }))
}

function renderContent(initialEntry = '/search?q=serum', count = 30) {
  window.requestAnimationFrame = (callback) => { callback(); return 1 }
  HTMLElement.prototype.scrollIntoView = vi.fn()
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <SearchResultsContent
        visibleProducts={products(count)}
        query="serum"
        cartItems={[]}
        addingProductId={null}
        onClearFilters={vi.fn()}
        onOpenAvailabilityRequest={vi.fn()}
        onResultClick={vi.fn()}
        onAddToCart={vi.fn()}
        onOutOfStockNotice={vi.fn()}
      />
      <LocationProbe />
    </MemoryRouter>,
  )
}

describe('SearchResultsContent pagination', () => {
  it('renders only one responsive page of results', () => {
    renderContent()
    expect(screen.getAllByTestId('product-card')).toHaveLength(SEARCH_RESULTS_PAGE_SIZE)
    expect(screen.getByText('30 نتيجة مطابقة')).toBeInTheDocument()
  })

  it('persists page changes in the URL and scrolls to the results', () => {
    renderContent()
    fireEvent.click(screen.getByRole('button', { name: 'الصفحة 2' }))
    expect(screen.getByTestId('location-search')).toHaveTextContent('q=serum&page=2')
    expect(screen.getByText('Product 13')).toBeInTheDocument()
    expect(HTMLElement.prototype.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
  })

  it('clamps an out-of-range shared URL to the final page', () => {
    renderContent('/search?q=serum&page=99')
    expect(screen.getByTestId('location-search')).toHaveTextContent('page=3')
    expect(screen.getAllByTestId('product-card')).toHaveLength(6)
  })

  it('renders a compact page window with ellipses for large result sets', () => {
    renderContent('/search?q=serum&page=5', 240)
    expect(screen.getByRole('button', { name: 'الصفحة 1' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'الصفحة 4' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'الصفحة 5' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: 'الصفحة 6' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'الصفحة 20' })).toBeInTheDocument()
    expect(document.querySelectorAll('.search-results-pagination__ellipsis')).toHaveLength(2)
  })
})
