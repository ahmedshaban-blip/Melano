import { useEffect, useRef } from 'react'

/**
 * Keeps the row-height estimate in step with a real row's measured height.
 *
 * The virtualizer positions not-yet-measured rows from its estimate. The static
 * estimate (500px) disagreed with the real rows (~356px here), so rows skipped
 * by a fast scroll kept the estimate, were placed too far down, and left ~144px
 * empty gaps. Once a real row measures a different height the estimate is
 * re-synced once (no measure/render loop); it resets when the columns change.
 */
export function useRowHeightSync({
  virtualRows,
  loadedRowCount,
  measuredRowHeight,
  setMeasuredRowHeight,
  rowVirtualizer,
  fallbackRowHeight,
  compositionKey,
}) {
  const compositionRef = useRef(compositionKey)
  const size = virtualRows.find((row) => row.index < loadedRowCount && row.size > 0)?.size || 0

  useEffect(() => {
    if (compositionRef.current === compositionKey) return
    compositionRef.current = compositionKey
    setMeasuredRowHeight(0)
    rowVirtualizer.measure()
  }, [compositionKey, setMeasuredRowHeight, rowVirtualizer])

  useEffect(() => {
    if (measuredRowHeight || !size || Math.abs(size - fallbackRowHeight) < 0.5) return
    setMeasuredRowHeight(size)
    rowVirtualizer.measure()
  }, [size, measuredRowHeight, fallbackRowHeight, setMeasuredRowHeight, rowVirtualizer])
}
