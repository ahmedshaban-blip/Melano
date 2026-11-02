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

import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { useWindowVirtualizer } from '@tanstack/react-virtual'
import { useElementDocumentOffset, useResponsiveGridColumns } from '../../../shared/hooks/useVirtualGridMetrics.js'
import { InfiniteScrollPagination } from './InfiniteScrollPagination.jsx'
import { ProductCard } from './ProductCard.jsx'

/* Row-based windowing keeps the brand grid intact while bounding mounted
   cards: worst case is (viewport rows + overscan on both sides) × columns —
   about 36 cards on a tall 4-column desktop viewport, under the 40-node
   budget shared with the admin insights table. */
const GRID_OVERSCAN_ROWS = 2
const LIST_OVERSCAN_ROWS = 4

function estimatedRowHeight(columnCount, isListView) {
  if (isListView) return 236
  if (columnCount === 1) return 680
  if (columnCount === 2) return 560
  return 500
}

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
  const columnCount = useResponsiveGridColumns(isListView)
  const rowCount = Math.ceil(products.length / columnCount)
  const [gridElement, setGridElement] = useState(null)
  const scrollMargin = useElementDocumentOffset(gridElement)
  // First visible product index, stored together with the column composition
  // it was measured under so a breakpoint change can re-anchor it.
  const visibleAnchorRef = useRef({ productIndex: 0, columnCount })
  const previousLayoutRef = useRef(null)
  const rows = useMemo(
    () => Array.from({ length: rowCount }, (_, rowIndex) => (
      products.slice(rowIndex * columnCount, (rowIndex + 1) * columnCount)
    )),
    [columnCount, products, rowCount],
  )
  const rowVirtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => estimatedRowHeight(columnCount, isListView),
    overscan: isListView ? LIST_OVERSCAN_ROWS : GRID_OVERSCAN_ROWS,
    scrollMargin,
    getItemKey: (index) => rows[index]?.[0]?.id || index,
  })
  const virtualRows = rowVirtualizer.getVirtualItems()

  useEffect(() => {
    rowVirtualizer.measure()
  }, [columnCount, isListView, rowVirtualizer])

  /* Preserve the first visible product when columns collapse (4 → 2 → 1) or
     the user switches grid ⇄ list: rows re-compose per breakpoint, so keeping
     the raw pixel offset would land on unrelated products. Declared BEFORE
     the tracker effect below so a layout change reads the anchor captured
     under the old composition before the tracker overwrites it. */
  useEffect(() => {
    const previousLayout = previousLayoutRef.current
    previousLayoutRef.current = { columnCount, isListView }
    if (!previousLayout) return
    if (previousLayout.columnCount === columnCount && previousLayout.isListView === isListView) return

    const anchorRowIndex = Math.floor(visibleAnchorRef.current.productIndex / columnCount)
    const frame = window.requestAnimationFrame(() => {
      rowVirtualizer.scrollToIndex(anchorRowIndex, { align: 'start' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [columnCount, isListView, rowVirtualizer])

  useEffect(() => {
    const firstRow = virtualRows[0]
    if (firstRow) {
      visibleAnchorRef.current = { productIndex: firstRow.index * columnCount, columnCount }
    }
  }, [columnCount, virtualRows])

  return (
    <>
      <div
        ref={setGridElement}
        className={`${isListView ? 'collection-list' : 'collection-grid'} collection-products-window`}
        style={{ height: rowVirtualizer.getTotalSize(), position: 'relative' }}
        data-testid="virtual-product-grid"
      >
        {virtualRows.map((virtualRow) => (
          <div
            key={virtualRow.key}
            data-index={virtualRow.index}
            ref={rowVirtualizer.measureElement}
            className={`virtual-product-row${isListView ? ' virtual-product-row--list' : ''}`}
            style={{ transform: `translateY(${virtualRow.start - scrollMargin}px)` }}
          >
            {rows[virtualRow.index].map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                layout={viewMode}
                isWishlisted={wishlistProductIdSet.has(product.id)}
                isWishlistDisabled={isLoadingSession}
                isInCart={cartProductIdSet.has(product.id)}
                isAddingToCart={addingProductId === product.id}
                onQuickBuyClick={onQuickBuyClick}
                onWishlistClick={onWishlistClick}
                onAddToCartClick={onAddToCartClick}
                /* The first visible row is the first screenful, so load its
                   images eagerly and at high priority; everything else stays
                   lazy. Without this no product image was high-priority, so the
                   above-the-fold ones queued behind every other request. */
                priority={virtualRow.index === 0}
              />
            ))}
          </div>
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
