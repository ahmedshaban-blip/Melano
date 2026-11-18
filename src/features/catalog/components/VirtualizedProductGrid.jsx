'use no memo'
/* React Compiler must not memoize this component.
 *
 * `useWindowVirtualizer` owns mutable measurement state and drives its own
 * re-renders from that state. Under the compiler's automatic memoization the
 * component stops re-rendering when the virtualizer reports a new visible
 * range, so `getVirtualItems()` keeps returning the empty first result and NOT
 * A SINGLE row is mounted — the "images disappeared" symptom. `'use no memo'`
 * is React's supported escape hatch for libraries that manage their own state
 * this way (the admin search-insights table does the same). */

import { memo } from 'react'
import { ProductGridSpinner } from './virtualized-grid/ProductGridSpinner.jsx'
import { VirtualProductRow } from './virtualized-grid/VirtualProductRow.jsx'
import { useLoadMoreOnRange } from './virtualized-grid/useLoadMoreOnRange.js'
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
  const { setGridElement, scrollMargin, rows, rowVirtualizer, virtualRows, columnCount, loadedRowCount, rowHeight } =
    useVirtualProductRows(products, isListView, totalCount)
  const lastVisibleIndex = virtualRows.length ? virtualRows[virtualRows.length - 1].index : -1
  useLoadMoreOnRange({ lastVisibleIndex, loadedRowCount, loadedCount: products.length, totalCount, onLoadMore })
  // Spinner sits two rows before the loaded/unloaded boundary (estimate fallback
  // when that row is not mounted yet).
  const firstUnloaded = virtualRows.find((row) => row.index >= loadedRowCount)
  const boundary = firstUnloaded ? firstUnloaded.start - scrollMargin : loadedRowCount * rowHeight
  const spinnerTop = Math.max(0, boundary - 2 * rowHeight)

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
      {products.length < totalCount && <ProductGridSpinner top={spinnerTop} />}
    </div>
  )
})
