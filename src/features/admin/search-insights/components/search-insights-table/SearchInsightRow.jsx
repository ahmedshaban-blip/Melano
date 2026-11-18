'use no memo'

import { memo } from 'react'
import { DATE_FORMATTER } from './searchInsightsTableConstants.js'

export const SearchInsightRow = memo(function SearchInsightRow({ insight, rowIndex, measureRef }) {
  return (
    <tr
      ref={measureRef}
      data-index={rowIndex}
      className="search-insights-data-row"
      aria-rowindex={rowIndex + 2}
      data-testid="search-insight-row"
    >
      <td><strong className="search-insights-query" title={insight.query}>{insight.query}</strong></td>
      <td>{insight.searchCount}</td>
      <td>
        {insight.zeroResultsCount > 0 ? (
          <span className="search-insights-zero">
            <span className="material-symbols-outlined" style={{ fontSize: '0.85rem' }} aria-hidden="true">error</span>
            {insight.zeroResultsCount}
          </span>
        ) : <span>0</span>}
      </td>
      <td>{insight.resultClicks}</td>
      <td>{insight.cartAdditions}</td>
      <td>{DATE_FORMATTER.format(new Date(insight.lastSearchedAt))}</td>
    </tr>
  )
})
