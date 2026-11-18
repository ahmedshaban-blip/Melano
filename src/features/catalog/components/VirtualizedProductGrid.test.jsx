import { act, render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { VirtualizedProductGrid } from './VirtualizedProductGrid.jsx'

const virtualMocks = vi.hoisted(() => ({
  scrollToIndex: vi.fn(),
  measure: vi.fn(),
  measureElement: vi.fn(),
  virtualRowIndexes: [0, 1, 2, 3, 4, 5, 6],
}))

vi.mock('@tanstack/react-virtual', () => ({
  useWindowVirtualizer: (options) => ({
    getVirtualItems: () => virtualMocks.virtualRowIndexes
      .filter((index) => index < options.count)
      .map((index) => ({ index, key: index, start: index * 500 })),
    getTotalSize: () => options.count * 500,
    measure: virtualMocks.measure,
    measureElement: virtualMocks.measureElement,
    scrollToIndex: virtualMocks.scrollToIndex,
  }),
}))

vi.mock('../../../shared/hooks/useVirtualGridMetrics.js', () => ({
  useResponsiveGridColumns: (isListView) => (isListView ? 1 : 4),
  useElementDocumentOffset: () => 0,
}))

vi.mock('./ProductCard.jsx', () => ({
  ProductCard: ({ product }) => <article data-testid="virtual-product-card">{product.title}</article>,
}))

class MockIntersectionObserver {
  static instances = []

  constructor(callback) {
    this.callback = callback
    MockIntersectionObserver.instances.push(this)
  }

  observe(target) {
    this.target = target
  }

  disconnect() {
    this.disconnected = true
  }

  unobserve() {}
}

const products = Array.from({ length: 100 }, (_, index) => ({ id: `p-${index}`, title: `Product ${index}` }))

function gridProps(overrides = {}) {
  return {
    products,
    viewMode: 'grid',
    totalCount: 160,
    onLoadMore: vi.fn(),
    wishlistProductIdSet: new Set(),
    cartProductIdSet: new Set(),
    isLoadingSession: false,
    ...overrides,
  }
}

afterEach(() => {
  virtualMocks.virtualRowIndexes = [0, 1, 2, 3, 4, 5, 6]
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

describe('VirtualizedProductGrid', () => {
  it('mounts only cards from active rows and stays under the 40-card budget', () => {
    render(<VirtualizedProductGrid {...gridProps()} />)
    expect(screen.getAllByTestId('virtual-product-card')).toHaveLength(28)
    // Height reserves the whole catalogue (160 / 4 columns = 40 rows), not just
    // the loaded batch, so the document track never grows as batches append.
    expect(screen.getByTestId('virtual-product-grid')).toHaveStyle({ height: '20000px' })
  })

  it('loads the next batch exactly once via the sentinel observer', () => {
    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
    const onLoadMore = vi.fn()
    const { unmount } = render(<VirtualizedProductGrid {...gridProps({ onLoadMore })} />)

    expect(document.querySelector('.load-more-container .product-card__spinner')).not.toBeNull()
    const observer = MockIntersectionObserver.instances.at(-1)
    act(() => {
      observer.callback([{ isIntersecting: true, intersectionRatio: 1 }])
    })
    act(() => {
      observer.callback([{ isIntersecting: true, intersectionRatio: 1 }])
    })

    expect(onLoadMore).toHaveBeenCalledTimes(1)

    unmount()
    expect(observer.disconnected).toBe(true)
  })

  it('hides the load-more sentinel when every product is mounted', () => {
    render(<VirtualizedProductGrid {...gridProps({ totalCount: products.length })} />)
    expect(document.querySelector('.load-more-container .product-card__spinner')).toBeNull()
  })

  it('re-anchors the first visible product across a grid-to-list switch', async () => {
    virtualMocks.virtualRowIndexes = [3, 4, 5, 6]
    const { rerender } = render(<VirtualizedProductGrid {...gridProps()} />)

    rerender(<VirtualizedProductGrid {...gridProps({ viewMode: 'list' })} />)

    // First visible row 3 under 4 columns = product index 12; in single-column
    // list mode that product lives on row 12.
    await waitFor(() => expect(virtualMocks.scrollToIndex).toHaveBeenCalledWith(12, { align: 'start' }))
  })
})
