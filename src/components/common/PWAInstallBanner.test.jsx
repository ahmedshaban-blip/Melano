import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { Link, MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom/vitest'
import PWAInstallBanner from './PWAInstallBanner.jsx'

const SHOW_DELAY_MS = 5000
const MANUAL_INSTALL_MESSAGE = 'الرجاء استخدام خيار "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية" من قائمة Chrome.'

function renderBanner(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <PWAInstallBanner />
    </MemoryRouter>
  )
}

function BannerNavigationHarness() {
  return (
    <>
      <Link to="/account">
        Go to account
      </Link>
      <PWAInstallBanner />
    </>
  )
}

describe('PWAInstallBanner', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
    localStorage.clear()

    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 375,
    })

    Object.defineProperty(window.navigator, 'userAgent', {
      configurable: true,
      value: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36',
    })

    Object.defineProperty(window.navigator, 'standalone', {
      configurable: true,
      value: false,
    })

    window.matchMedia = vi.fn().mockImplementation(() => ({
      matches: false,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))

    window.alert = vi.fn()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('does not render when on excluded routes (admin, checkout, login, signup)', () => {
    const excludedPaths = [
      '/admin',
      '/admin/orders',
      '/checkout/shipping',
      '/checkout/payment',
      '/login',
      '/signup',
    ]

    excludedPaths.forEach((path) => {
      const { container } = renderBanner(path)
      expect(container.firstChild).toBeNull()
    })
  })

  it('renders on storefront route after beforeinstallprompt delay', async () => {
    const { container } = renderBanner()

    act(() => {
      const event = new Event('beforeinstallprompt')
      event.preventDefault = vi.fn()
      window.dispatchEvent(event)
      vi.advanceTimersByTime(SHOW_DELAY_MS)
    })

    expect(container.querySelector('.pwa-install-banner')).toHaveClass('pwa-visible')
  })

  it('renders Android fallback when beforeinstallprompt never fires', () => {
    const { container } = renderBanner()

    act(() => {
      vi.advanceTimersByTime(SHOW_DELAY_MS)
    })

    expect(container.querySelector('.pwa-install-banner')).toHaveClass('pwa-visible')

    act(() => {
      screen.getByRole('button', { name: 'تثبيت' }).click()
    })

    expect(window.alert).toHaveBeenCalledWith(MANUAL_INSTALL_MESSAGE)
  })

  it('does not render when recently dismissed', () => {
    localStorage.setItem('melano_pwa_dismissed_time', Date.now().toString())

    const { container } = renderBanner()

    act(() => {
      vi.advanceTimersByTime(SHOW_DELAY_MS)
    })

    expect(container.querySelector('.pwa-install-banner')).not.toHaveClass('pwa-visible')
  })

  it('keeps hook ordering stable when navigating from an excluded route to an included route', () => {
    expect(() => {
      render(
        <MemoryRouter initialEntries={['/login']}>
          <BannerNavigationHarness />
        </MemoryRouter>
      )

      act(() => {
        screen.getByRole('button', { name: 'Go to account' }).click()
      })
    }).not.toThrow()
  })
})
