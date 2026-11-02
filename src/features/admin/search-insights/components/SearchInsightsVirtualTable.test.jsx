import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { describe, expect, it, vi } from 'vitest'
import { SearchInsightsVirtualTable } from './SearchInsightsVirtualTable.jsx'

vi.mock('@tanstack/react-virtual', () => ({
  useVirtualizer: ({ count }) => {
    const activeCount = Math.min(count, 26)
    return {
      getVirtualItems: () => Array.from({ length: activeCount }, (_, index) => ({
        index,
        key: index,
        start: index * 60,
        end: (index + 1) * 60,
      })),
      getTotalSize: () => count * 60,
      scrollToOffset: vi.fn(),
      measureElement: vi.fn(),
    }
  },
}))

function queries(count) {
  return Array.from({ length: count }, (_, index) => ({
    query: `query ${index + 1}`,
    normalizedQuery: `query-${index + 1}`,
    searchCount: index + 1,
    zeroResultsCount: index % 2,
    resultClicks: index,
    cartAdditions: index,
    lastSearchedAt: '2026-01-01T12:00:00.000Z',
  }))
}

describe('SearchInsightsVirtualTable', () => {
  it('caps active data rows below forty for a 2,000-row dataset', () => {
    render(<SearchInsightsVirtualTable queries={queries(2000)} resetKey="all" />)
    expect(screen.getAllByTestId('search-insight-row')).toHaveLength(26)
    expect(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '2001')
  })

  it('keeps a semantic empty state', () => {
    render(<SearchInsightsVirtualTable queries={[]} resetKey="empty" />)
    expect(screen.getByText('لا توجد استعلامات مطابقة للفلاتر المحددة.')).toHaveAttribute('colspan', '6')
  })
})
