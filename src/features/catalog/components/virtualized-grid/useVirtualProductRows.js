'use no memo'
/* The virtualizer owns mutable measurement state and drives its own
 * re-renders from that state, so this hook must not be auto-memoized either
 * (see the partner explanation in VirtualizedProductGrid.jsx). */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useWindowVirtualizer } from '@tanstack/react-virtual'
import { useElementDocumentOffset, useResponsiveGridColumns } from '../../../../shared/hooks/useVirtualGridMetrics.js'
import { GRID_OVERSCAN_ROWS, LIST_OVERSCAN_ROWS, estimatedRowHeight } from './virtualGridConstants.js'

export function useVirtualProductRows(products, isListView) {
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

  return { gridElement, setGridElement, scrollMargin, rows, rowVirtualizer, virtualRows }
}
