'use no memo'
/* React Compiler must not memoize this component.
 *
 * `useWindowVirtualizer` owns mutable measurement state and drives its own
 * re-renders from that state. Under the compiler's automatic memoization the
 * component stops re-rendering when the virtualizer reports a new visible
 * range, so `getVirtualItems()` keeps returning the empty first result and NOT
 * A SINGLE row (and therefore not a single product image) is mounted — the
 * grid spacer still reports the full height, which is exactly the "images
 * disappeared" symptom. `'use no memo'` is React's supported escape hatch for
 * libraries that manage their own state this way.
 *
 * The admin search-insights table takes the same escape hatch for the same
 * reason (see SearchInsightsVirtualTable.jsx). */

import { memo } from 'react'
import { InfiniteScrollPagination } from './InfiniteScrollPagination.jsx'
import { VirtualProductRow } from './virtualized-grid/VirtualProductRow.jsx'
import { useVirtualProductRows } from './virtualized-grid/useVirtualProductRows.js'

export const VirtualizedProductGrid = memo(function VirtualizedProductGrid({
  products,
  viewMode,
  totalCount,
  onLoadMore,
  wishlistProductIdSet,
  cartProductIdSet,
  addingProductId,
  isLoadingSession,
  onQuickBuyClick,
  onWishlistClick,
  onAddToCartClick,
}) {
  const isListView = viewMode === 'list'
  const { setGridElement, scrollMargin, rows, rowVirtualizer, virtualRows } =
    useVirtualProductRows(products, isListView)

  return (
    <>
      <div
        ref={setGridElement}
        className={`${isListView ? 'collection-list' : 'collection-grid'} collection-products-window`}
        style={{ height: rowVirtualizer.getTotalSize(), position: 'relative' }}
        data-testid="virtual-product-grid"
      >
        {virtualRows.map((virtualRow) => (
          <VirtualProductRow
            key={virtualRow.key}
            virtualRow={virtualRow}
            measureElement={rowVirtualizer.measureElement}
            scrollMargin={scrollMargin}
            isListView={isListView}
            viewMode={viewMode}
            products={rows[virtualRow.index]}
            wishlistProductIdSet={wishlistProductIdSet}
            cartProductIdSet={cartProductIdSet}
            addingProductId={addingProductId}
            isLoadingSession={isLoadingSession}
            onQuickBuyClick={onQuickBuyClick}
            onWishlistClick={onWishlistClick}
            onAddToCartClick={onAddToCartClick}
          />
        ))}
      </div>
      {/* Sentinel loading AFTER the virtual container. The container's spacer
          height keeps the document track exact, so this proven observer
          re-arms exactly like the pre-virtualization infinite scroll did and
          can never cascade pages from inside the overscan window. */}
      <InfiniteScrollPagination
        visibleCount={products.length}
        totalCount={totalCount}
        onLoadMore={onLoadMore}
      />
    </>
  )
})
