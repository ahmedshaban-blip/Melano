import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import LoginPage from './LoginPage.jsx'
import { signInWithEmailPassword, signInWithGoogle, isAdminUser } from '../services/authService.js'
import '@testing-library/jest-dom'

import { useAuthSession } from '../hooks/useAuthSession.js'

vi.mock('../hooks/useAuthSession.js', () => ({
  useAuthSession: vi.fn().mockReturnValue({ isLoadingSession: false, user: null }),
}))

vi.mock('../services/authService.js', () => ({
  signInWithEmailPassword: vi.fn(),
  signInWithGoogle: vi.fn(),
  isAdminUser: vi.fn(),
}))

vi.mock('../../../shared/services/settingsService.js', () => ({
  getCustomerServiceWhatsApp: vi.fn().mockResolvedValue('01013857887'),
}))

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async (importOriginal) => {
  const original = await importOriginal()
  return {
    ...original,
    useNavigate: () => mockNavigate,
  }
})

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.sessionStorage.clear()
  })

  it('redirects user to /account?phone=01012345678 when phone parameter is provided', async () => {
    signInWithEmailPassword.mockResolvedValue({ id: 'user-1' })
    isAdminUser.mockReturnValue(false)

    const { container } = render(
      <MemoryRouter initialEntries={['/login?phone=01012345678']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    )

    fireEvent.change(container.querySelector('#login-email'), { target: { value: 'user@example.com' } })
    fireEvent.change(container.querySelector('#login-password'), { target: { value: 'password123' } })
    fireEvent.submit(container.querySelector('form.login-form'))

    await waitFor(() => {
      expect(signInWithEmailPassword).toHaveBeenCalledWith({
        email: 'user@example.com',
        password: 'password123',
      })
    })

    expect(mockNavigate).toHaveBeenCalledWith('/account?phone=01012345678')
  })

  it('preserves returnTo and appends phone parameter upon successful login', async () => {
    signInWithEmailPassword.mockResolvedValue({ id: 'user-1' })
    isAdminUser.mockReturnValue(false)

    const { container } = render(
      <MemoryRouter initialEntries={['/login?returnTo=/checkout/shipping&phone=01012345678']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    )

    fireEvent.change(container.querySelector('#login-email'), { target: { value: 'user@example.com' } })
    fireEvent.change(container.querySelector('#login-password'), { target: { value: 'password123' } })
    fireEvent.submit(container.querySelector('form.login-form'))

    await waitFor(() => {
      expect(signInWithEmailPassword).toHaveBeenCalled()
    })

    expect(mockNavigate).toHaveBeenCalledWith('/checkout/shipping?phone=01012345678')
  })

  it('stores destination and phone in sessionStorage during Google login', async () => {
    signInWithGoogle.mockResolvedValue()

    render(
      <MemoryRouter initialEntries={['/login?returnTo=/account&phone=01012345678']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    )

    fireEvent.click(screen.getByRole('button', { name: /تسجيل الدخول بواسطة جوجل/i }))

    await waitFor(() => {
      expect(signInWithGoogle).toHaveBeenCalled()
    })

    expect(window.sessionStorage.getItem('melano_auth_return_to')).toBe('/account?phone=01012345678')
    expect(window.sessionStorage.getItem('melano_auth_phone')).toBe('01012345678')
  })

  it('automatically redirects authenticated users visiting /login to /account', async () => {
    useAuthSession.mockReturnValue({ isLoadingSession: false, user: { id: 'user-1' } })
    isAdminUser.mockReturnValue(false)

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/account', { replace: true })
    })
  })

  it('redirects admin users logging in directly to /admin dashboard', async () => {
    signInWithEmailPassword.mockResolvedValue({ id: 'admin-user', app_metadata: { role: 'admin' } })
    isAdminUser.mockReturnValue(true)

    const { container } = render(
      <MemoryRouter initialEntries={['/login?returnTo=/account']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    )

    fireEvent.change(container.querySelector('#login-email'), { target: { value: 'admin@example.com' } })
    fireEvent.change(container.querySelector('#login-password'), { target: { value: 'admin123' } })
    fireEvent.submit(container.querySelector('form.login-form'))

    await waitFor(() => {
      expect(signInWithEmailPassword).toHaveBeenCalledWith({
        email: 'admin@example.com',
        password: 'admin123',
      })
    })

    expect(mockNavigate).toHaveBeenCalledWith('/admin')
  })
})

