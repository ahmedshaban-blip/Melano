import { describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { ErrorBoundary } from './ErrorBoundary.jsx'

describe('ErrorBoundary', () => {
  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <p>healthy content</p>
      </ErrorBoundary>,
    )
    expect(screen.getByText('healthy content')).toBeInTheDocument()
  })

  it('renders fallback with retry and recovers', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    let shouldThrow = true
    function MaybeBoom() {
      if (shouldThrow) throw new Error('boom')
      return <p>recovered</p>
    }
    try {
      render(
        <ErrorBoundary>
          <MaybeBoom />
        </ErrorBoundary>,
      )
      expect(screen.getByRole('alert')).toBeInTheDocument()
      shouldThrow = false
      fireEvent.click(screen.getByRole('button', { name: /إعادة المحاولة/ }))
      expect(screen.getByText('recovered')).toBeInTheDocument()
    } finally {
      console.error.mockRestore()
    }
  })
})
