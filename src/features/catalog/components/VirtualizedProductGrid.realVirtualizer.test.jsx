// Regression guard for "product images disappeared": React Compiler must not
// memoize the component that drives `useWindowVirtualizer`.
//
// The bug that shipped: under React Compiler's automatic memoization
// `VirtualizedProductGrid` stopped re-rendering when the virtualizer reported a
// new visible range, so `getVirtualItems()` kept returning its empty first
// result and NOT ONE row (and therefore not one product image) was mounted —
// while the spacer still reported the full height, so the grid looked present
// but empty. The sibling test mocks `@tanstack/react-virtual`, so it cannot see
// this. This test renders the REAL window virtualizer.
import { render } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { describe, expect, it, vi } from 'vitest'
import { VirtualizedProductGrid } from './VirtualizedProductGrid.jsx'

vi.mock('./ProductCard.jsx', () => ({
  ProductCard: ({ product }) => <article data-testid="virtual-product-card">{product.title}</article>,
}))

const products = Array.from({ length: 40 }, (_, index) => ({
  id: `p-${index}`,
  title: `Product ${index}`,
  imageUrl: `https://example.com/p-${index}.jpg`,
}))

describe('VirtualizedProductGrid with the real virtualizer', () => {
  it('mounts at least one row so product images can render', () => {
    // jsdom reports every getBoundingClientRect as 0 but still exposes
    // innerHeight (768), so the real window virtualizer's visible range is
    // non-empty. If the component were memoized into never re-rendering after
    // the virtualizer measures, this would be 0.
    const { container } = render(
      <VirtualizedProductGrid
        products={products}
        viewMode="grid"
        totalCount={products.length}
        onLoadMore={() => {}}
        wishlistProductIdSet={new Set()}
        cartProductIdSet={new Set()}
        isLoadingSession={false}
      />,
    )

    expect(container.querySelectorAll('.virtual-product-row').length).toBeGreaterThan(0)
    // The whole point: real cards (and their images) reach the DOM.
    expect(container.querySelector('[data-testid="virtual-product-card"]')).not.toBeNull()
  })
})
