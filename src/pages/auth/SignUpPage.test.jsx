import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import SignUpPage from './SignUpPage.jsx'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { isAdminUser } from '../../services/authService.js'
import '@testing-library/jest-dom'

vi.mock('../../hooks/useAuthSession.js', () => ({
  useAuthSession: vi.fn().mockReturnValue({ isLoadingSession: false, user: null }),
}))

vi.mock('../../services/authService.js', () => ({
  signUpWithEmailPassword: vi.fn(),
  signInWithGoogle: vi.fn(),
  isAdminUser: vi.fn(),
}))

const mockNavigate = vi.fn()

vi.mock('react-router-dom', async (importOriginal) => {
  const original = await importOriginal()
  return {
    ...original,
    useNavigate: () => mockNavigate,
  }
})

describe('SignUpPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.sessionStorage.clear()
  })

  it('automatically redirects authenticated users visiting /signup to /account', async () => {
    useAuthSession.mockReturnValue({ isLoadingSession: false, user: { id: 'user-1' } })
    isAdminUser.mockReturnValue(false)

    render(
      <MemoryRouter initialEntries={['/signup']}>
        <Routes>
          <Route path="/signup" element={<SignUpPage />} />
        </Routes>
      </MemoryRouter>
    )

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/account', { replace: true })
    })
  })
})
