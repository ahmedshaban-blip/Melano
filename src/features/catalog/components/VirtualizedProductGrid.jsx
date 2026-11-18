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
import { ProductGridLoadMore } from './virtualized-grid/ProductGridLoadMore.jsx'
import { VirtualProductRow } from './virtualized-grid/VirtualProductRow.jsx'
import { useVirtualProductRows } from './virtualized-grid/useVirtualProductRows.js'
import { estimatedRowHeight } from './virtualized-grid/virtualGridConstants.js'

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
  const { setGridElement, scrollMargin, rows, rowVirtualizer, virtualRows, columnCount, loadedRowCount } =
    useVirtualProductRows(products, isListView, totalCount)
  const rowHeight = estimatedRowHeight(columnCount, isListView)
  // Anchor the sentinel at the real loaded/unloaded boundary one row early
  // (falls back to the estimate when that row is not mounted yet).
  const firstUnloaded = virtualRows.find((row) => row.index >= loadedRowCount)
  const boundary = firstUnloaded ? firstUnloaded.start - scrollMargin : loadedRowCount * rowHeight
  const sentinelTop = Math.max(0, boundary - rowHeight)

  return (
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
          columnCount={columnCount}
          placeholderHeight={rowHeight}
          wishlistProductIdSet={wishlistProductIdSet}
          cartProductIdSet={cartProductIdSet}
          addingProductId={addingProductId}
          isLoadingSession={isLoadingSession}
          onQuickBuyClick={onQuickBuyClick}
          onWishlistClick={onWishlistClick}
          onAddToCartClick={onAddToCartClick}
        />
      ))}
      <ProductGridLoadMore
        top={sentinelTop}
        visibleCount={products.length}
        totalCount={totalCount}
        onLoadMore={onLoadMore}
      />
    </div>
  )
})
