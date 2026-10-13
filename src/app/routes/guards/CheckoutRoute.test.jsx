import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { CheckoutRoute } from './CheckoutRoute.jsx'
import { useAuthSession } from '../../../features/auth/index.js'

vi.mock('../../../features/auth/index.js', () => ({
  useAuthSession: vi.fn(),
}))

function LocationProbe() {
  const location = useLocation()
  return <div data-testid="location">{`${location.pathname}${location.search}`}</div>
}

function renderCheckoutRoute(initialEntry = '/checkout/payment') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route element={<CheckoutRoute />}>
          <Route path="/checkout/payment" element={<div>Checkout outlet</div>} />
          <Route path="/checkout/shipping" element={<div>Shipping outlet</div>} />
        </Route>
        <Route path="/login" element={<><div>Login page</div><LocationProbe /></>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('CheckoutRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows the loader while the auth session is resolving', () => {
    useAuthSession.mockReturnValue({ isLoadingSession: true, user: null })

    renderCheckoutRoute()

    expect(screen.getByText('جاري التحقق من تسجيل الدخول...')).toBeInTheDocument()
  })

  it('redirects anonymous visitors to login', () => {
    useAuthSession.mockReturnValue({ isLoadingSession: false, user: null })

    renderCheckoutRoute('/checkout/payment')

    expect(screen.getByText('Login page')).toBeInTheDocument()
    expect(screen.queryByText('Checkout outlet')).not.toBeInTheDocument()
  })

  it('preserves the full checkout returnTo including quick_buy query', () => {
    useAuthSession.mockReturnValue({ isLoadingSession: false, user: null })

    renderCheckoutRoute('/checkout/payment?quick_buy=prod-rose-serum')

    expect(screen.getByTestId('location')).toHaveTextContent(
      '/login?returnTo=%2Fcheckout%2Fpayment%3Fquick_buy%3Dprod-rose-serum',
    )
  })

  it('renders the checkout outlet for an authenticated user', () => {
    useAuthSession.mockReturnValue({ isLoadingSession: false, user: { id: 'user-1' } })

    renderCheckoutRoute('/checkout/payment?quick_buy=prod-rose-serum')

    expect(screen.getByText('Checkout outlet')).toBeInTheDocument()
  })
})
