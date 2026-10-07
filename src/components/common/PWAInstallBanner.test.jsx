import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import { Link, MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom/vitest'
import PWAInstallBanner from './PWAInstallBanner.jsx'

// Kept in sync with the component on purpose: it is a real product decision
// (the banner appears only after the visitor's first interaction, so it never
// paints a fixed overlay on the frames the first-load animation runs on), not an
// implementation detail.
const SHOW_DELAY_MS = 600
const RECHECK_INSTALL_STATE_DELAY_MS = 1500

function interactAndWait() {
  window.dispatchEvent(new Event('pointerdown'))
  vi.advanceTimersByTime(SHOW_DELAY_MS)
}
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
      interactAndWait()
    })

    expect(container.querySelector('.pwa-install-banner')).toHaveClass('pwa-visible')
  })

  it('stays hidden until the visitor first interacts, however long that takes', () => {
    const { container } = renderBanner()

    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    expect(container.querySelector('.pwa-install-banner')).not.toHaveClass('pwa-visible')

    act(() => {
      interactAndWait()
    })
    expect(container.querySelector('.pwa-install-banner')).toHaveClass('pwa-visible')
  })

  it('renders Android fallback when beforeinstallprompt never fires', () => {
    renderBanner()

    act(() => {
      interactAndWait()
    })

    // Should show marketing text, not manual hint
    expect(screen.getByText(/تسوق أسرع وروتين جمال مخصص بلمسة واحدة/)).toBeInTheDocument()
    expect(screen.queryByText(/افتحي قائمة Chrome ثم اختاري تثبيت التطبيق/)).not.toBeInTheDocument()
  })

  it('shows manual hint only after clicking install without a native prompt', () => {
    renderBanner()

    act(() => {
      interactAndWait()
    })

    // Initially marketing text
    expect(screen.getByText(/تسوق أسرع/)).toBeInTheDocument()

    // Click install — no deferredPrompt available
    act(() => {
      screen.getByRole('button', { name: 'تثبيت' }).click()
    })

    // Now manual hint should appear
    expect(screen.getByText(/افتحي قائمة Chrome ثم اختاري تثبيت التطبيق/)).toBeInTheDocument()
  })

  it('opens the iOS Safari guide when install is clicked on Safari', () => {
    Object.defineProperty(window.navigator, 'userAgent', {
      configurable: true,
      value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
    })

    renderBanner()

    act(() => {
      interactAndWait()
    })

    act(() => {
      screen.getByRole('button', { name: 'تثبيت' }).click()
    })

    expect(screen.getByText('تثبيت التطبيق على آيفون')).toBeInTheDocument()
    expect(screen.getByText(/إضافة إلى الصفحة الرئيسية/)).toBeInTheDocument()
  })

  it('opens Safari guidance when install is clicked on iPhone non-Safari browser', () => {
    Object.defineProperty(window.navigator, 'userAgent', {
      configurable: true,
      value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.0.0 Mobile/15E148 Safari/604.1',
    })

    renderBanner()

    act(() => {
      interactAndWait()
    })

    act(() => {
      screen.getByRole('button', { name: 'تثبيت' }).click()
    })

    expect(screen.getByText('افتحي الموقع في سفاري أولاً')).toBeInTheDocument()
    expect(screen.getByText(/Safari/)).toBeInTheDocument()
  })

  it('hides the banner when the app is already installed in standalone mode', () => {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === '(display-mode: standalone)',
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))

    const { container } = renderBanner()

    act(() => {
      interactAndWait()
    })

    expect(container.querySelector('.pwa-install-banner')).not.toHaveClass('pwa-visible')
  })

  it('shows a one-time success message after the appinstalled event then hides the banner', () => {
    renderBanner()

    act(() => {
      const event = new Event('beforeinstallprompt')
      event.preventDefault = vi.fn()
      event.prompt = vi.fn()
      event.userChoice = Promise.resolve({ outcome: 'accepted' })
      window.dispatchEvent(event)
      interactAndWait()
    })

    act(() => {
      window.dispatchEvent(new Event('appinstalled'))
    })

    expect(screen.getByText('تم تثبيت التطبيق بنجاح')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(2500)
    })

    expect(screen.queryByText('تم تثبيت التطبيق بنجاح')).not.toBeInTheDocument()
  })

  it('does not render when install state is stored and the site is reopened in browser', () => {
    localStorage.setItem('melano_pwa_installed', Date.now().toString())

    const { container } = renderBanner()

    act(() => {
      interactAndWait()
    })

    expect(container.querySelector('.pwa-install-banner')).not.toHaveClass('pwa-visible')
  })

  it('keeps stored install state across browser reloads', () => {
    const installTime = Date.now().toString()
    localStorage.setItem('melano_pwa_installed', installTime)

    renderBanner()

    expect(localStorage.getItem('melano_pwa_installed')).toBe(installTime)

    act(() => {
      interactAndWait()
    })

    expect(screen.queryByText(/افتحي قائمة Chrome ثم اختاري تثبيت التطبيق/)).not.toBeInTheDocument()
  })

  it('re-shows banner when installed flag has expired (30+ days)', () => {
    const thirtyOneDaysAgo = Date.now() - (31 * 24 * 60 * 60 * 1000)
    localStorage.setItem('melano_pwa_installed', thirtyOneDaysAgo.toString())

    renderBanner()

    act(() => {
      interactAndWait()
    })

    // Expired flag — banner should appear with marketing text
    expect(screen.getByText(/تسوق أسرع/)).toBeInTheDocument()
  })

  it('restores installability only when beforeinstallprompt fires again', () => {
    localStorage.setItem('melano_pwa_installed', Date.now().toString())

    const { container } = renderBanner()

    act(() => {
      const event = new Event('beforeinstallprompt')
      event.preventDefault = vi.fn()
      window.dispatchEvent(event)
      interactAndWait()
    })

    expect(localStorage.getItem('melano_pwa_installed')).toBeNull()
    expect(container.querySelector('.pwa-install-banner')).toHaveClass('pwa-visible')
  })

  it('does not show manual hint after install succeeds', async () => {
    renderBanner()

    const event = new Event('beforeinstallprompt')
    event.preventDefault = vi.fn()
    event.prompt = vi.fn()
    event.userChoice = Promise.resolve({ outcome: 'accepted' })

    act(() => {
      window.dispatchEvent(event)
      interactAndWait()
    })

    await act(async () => {
      screen.getByRole('button', { name: 'تثبيت' }).click()
      await event.userChoice
    })

    act(() => {
      window.dispatchEvent(new Event('appinstalled'))
      vi.advanceTimersByTime(RECHECK_INSTALL_STATE_DELAY_MS)
    })

    expect(screen.queryByText(/افتحي قائمة Chrome ثم اختاري تثبيت التطبيق/)).not.toBeInTheDocument()
  })

  it('does not render when recently dismissed', () => {
    localStorage.setItem('melano_pwa_dismissed_time', Date.now().toString())

    const { container } = renderBanner()

    act(() => {
      interactAndWait()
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
        screen.getByRole('link', { name: 'Go to account' }).click()
      })
    }).not.toThrow()
  })
})
