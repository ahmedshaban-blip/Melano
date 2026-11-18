'use no memo'

import { useEffect, useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { ROW_HEIGHT, ROW_OVERSCAN } from './search-insights-table/searchInsightsTableConstants.js'
import { SearchInsightRow } from './search-insights-table/SearchInsightRow.jsx'
import { SpacerRow } from './search-insights-table/SpacerRow.jsx'

export function SearchInsightsVirtualTable({ queries, resetKey }) {
  const viewportRef = useRef(null)
  // TanStack Virtual intentionally owns mutable measurement state; keep this
  // component outside React Compiler memoization and memoize leaf rows instead.
  // eslint-disable-next-line react-hooks/incompatible-library
  const rowVirtualizer = useVirtualizer({
    count: queries.length,
    getScrollElement: () => viewportRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: ROW_OVERSCAN,
    getItemKey: (index) => queries[index]?.normalizedQuery || queries[index]?.query || index,
  })
  const virtualRows = rowVirtualizer.getVirtualItems()
  const firstRow = virtualRows[0]
  const lastRow = virtualRows[virtualRows.length - 1]
  const beforeHeight = firstRow?.start || 0
  const afterHeight = lastRow ? rowVirtualizer.getTotalSize() - lastRow.end : 0

  useEffect(() => {
    rowVirtualizer.scrollToOffset(0)
  }, [resetKey, rowVirtualizer])

  return (
    <div className="table-responsive search-insights-virtual-viewport" ref={viewportRef} data-testid="search-insights-viewport">
      <table className="admin-data-table search-insights-virtual-table" aria-rowcount={queries.length + 1}>
        <caption className="visually-hidden">الاستعلامات المسجلة</caption>
        <thead><tr><th scope="col">الاستعلام</th><th scope="col">مرات البحث</th><th scope="col">بلا نتائج</th><th scope="col">نقرات</th><th scope="col">إضافة للسلة</th><th scope="col">آخر بحث</th></tr></thead>
        <tbody>
          {queries.length === 0 ? <tr><td colSpan="6" className="search-insights-empty">لا توجد استعلامات مطابقة للفلاتر المحددة.</td></tr> : null}
          <SpacerRow height={beforeHeight} />
          {virtualRows.map((virtualRow) => (
            <SearchInsightRow
              key={virtualRow.key}
              insight={queries[virtualRow.index]}
              rowIndex={virtualRow.index}
              measureRef={rowVirtualizer.measureElement}
            />
          ))}
          <SpacerRow height={afterHeight} />
        </tbody>
      </table>
    </div>
  )
}
