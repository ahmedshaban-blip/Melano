import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import '@testing-library/jest-dom/vitest'
import { AnalyticsMetricsGrid } from './AnalyticsMetricsGrid.jsx'

describe('AnalyticsMetricsGrid', () => {
  it('renders customer acquisition metric card العملاء الجدد with metric value', () => {
    const mockMetrics = {
      totalSales: 15000,
      totalOrders: 42,
      averageOrderValue: 357.14,
      newCustomers: 18,
      wishlistAdditions: 95,
    }

    render(<AnalyticsMetricsGrid metrics={mockMetrics} isLoading={false} />)

    expect(screen.getByText('العملاء الجدد')).toBeInTheDocument()
    expect(screen.getByText('18')).toBeInTheDocument()
    expect(screen.getByText('عملاء جدد انضموا بالفترة')).toBeInTheDocument()
    expect(screen.getByText('النمو')).toBeInTheDocument()
  })

  it('renders loading state correctly across all cards including العملاء الجدد', () => {
    render(<AnalyticsMetricsGrid metrics={null} isLoading={true} />)

    const loadingEllipses = screen.getAllByText('...')
    expect(loadingEllipses.length).toBe(5)
  })
})
