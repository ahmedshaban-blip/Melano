/* Row-based windowing keeps the brand grid intact while bounding mounted
   cards: worst case is (viewport rows + overscan on both sides) × columns —
   about 36 cards on a tall 4-column desktop viewport, under the 40-node
   budget shared with the admin insights table. */
export const GRID_OVERSCAN_ROWS = 2
export const LIST_OVERSCAN_ROWS = 4

export function estimatedRowHeight(columnCount, isListView) {
  if (isListView) return 236
  if (columnCount === 1) return 680
  if (columnCount === 2) return 560
  return 500
}
