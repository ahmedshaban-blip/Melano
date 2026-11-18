'use no memo'
/* The virtualizer owns mutable measurement state and drives its own
 * re-renders from that state, so this hook must not be auto-memoized either
 * (see the partner explanation in VirtualizedProductGrid.jsx). */
import { useEffect, useMemo, useRef, useState } from 'react'
import { useWindowVirtualizer } from '@tanstack/react-virtual'
import { useElementDocumentOffset, useResponsiveGridColumns } from '../../../../shared/hooks/useVirtualGridMetrics.js'
import { GRID_OVERSCAN_ROWS, LIST_OVERSCAN_ROWS, estimatedRowHeight } from './virtualGridConstants.js'
import { useRowHeightSync } from './useMeasuredRowHeight.js'

// Frozen empty row: a placeholder row keeps a stable identity between renders.
const EMPTY_ROW = []

export function useVirtualProductRows(products, isListView, totalCount) {
  const columnCount = useResponsiveGridColumns(isListView)
  // Reserve the whole catalogue so the sticky filters sidebar is never re-pinned.
  const total = Math.max(products.length, totalCount ?? products.length)
  const rowCount = Math.ceil(total / columnCount)
  const loadedRowCount = Math.ceil(products.length / columnCount)
  const [gridElement, setGridElement] = useState(null)
  const [measuredRowHeight, setMeasuredRowHeight] = useState(0)
  const scrollMargin = useElementDocumentOffset(gridElement)
  const fallbackRowHeight = estimatedRowHeight(columnCount, isListView)
  // First visible product index plus the column composition it was measured
  // under, so a breakpoint change can re-anchor it.
  const visibleAnchorRef = useRef({ productIndex: 0, columnCount })
  const previousLayoutRef = useRef(null)
  const rows = useMemo(
    () => Array.from({ length: rowCount }, (_, rowIndex) => (
      rowIndex < loadedRowCount
        ? products.slice(rowIndex * columnCount, (rowIndex + 1) * columnCount)
        : EMPTY_ROW
    )),
    [columnCount, loadedRowCount, products, rowCount],
  )
  const rowVirtualizer = useWindowVirtualizer({
    count: rowCount,
    estimateSize: () => measuredRowHeight || fallbackRowHeight,
    overscan: isListView ? LIST_OVERSCAN_ROWS : GRID_OVERSCAN_ROWS,
    scrollMargin,
    getItemKey: (index) => rows[index][0]?.id || `placeholder-${index}`,
  })
  const virtualRows = rowVirtualizer.getVirtualItems()
  useRowHeightSync({
    virtualRows,
    loadedRowCount,
    measuredRowHeight,
    setMeasuredRowHeight,
    rowVirtualizer,
    fallbackRowHeight,
    compositionKey: `${columnCount}-${isListView}`,
  })
  const rowHeight = measuredRowHeight || fallbackRowHeight

  /* Preserve the first visible product when columns collapse or the view
     switches grid ⇄ list (rows re-compose per breakpoint, so the raw pixel
     offset would land elsewhere). Declared BEFORE the tracker below so a
     layout change reads the anchor captured under the old composition. */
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

  return { gridElement, setGridElement, scrollMargin, rows, rowVirtualizer, virtualRows, columnCount, loadedRowCount, rowHeight }
}
