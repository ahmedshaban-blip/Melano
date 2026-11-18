import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom/vitest'
import { optimizeImageUrl } from '../utils/imageOptimizer.js'
import { isProxyHostDown, resetProxyHosts } from '../utils/imageProxyBreaker.js'
import { OptimizedImage } from './OptimizedImage.jsx'

const SOURCE = 'https://images.example.com/rose cream.jpg?v=2'
const PROXIED_SOURCE = optimizeImageUrl(SOURCE, { width: 400, proxy: true })

describe('OptimizedImage', () => {
  beforeEach(() => {
    // The proxy circuit breaker is session-scoped module state; keep tests
    // independent of each other and of ordering.
    resetProxyHosts()
  })

  it('renders the source directly when the proxy is off (default)', () => {
    render(<OptimizedImage src={SOURCE} alt="Rose cream" width="400" height="500" widths={[200, 400]} />)

    const image = screen.getByRole('img', { name: 'Rose cream' })
    expect(image).toHaveAttribute('src', SOURCE)
    expect(image).toHaveAttribute('loading', 'lazy')
    expect(image).toHaveAttribute('decoding', 'async')
    expect(image.parentElement).toHaveStyle({ aspectRatio: '400 / 500' })
    // No proxy means no resizable variants.
    expect(image).not.toHaveAttribute('srcset')
  })

  it('renders responsive srcset when the proxy is on', () => {
    render(<OptimizedImage src={SOURCE} alt="Proxied" width="400" height="500" widths={[200, 400]} proxy />)

    const image = screen.getByRole('img', { name: 'Proxied' })
    expect(image).toHaveAttribute('src', PROXIED_SOURCE)
    expect(image.getAttribute('srcset')).toContain(' 200w')
    expect(image.getAttribute('srcset')).toContain(' 400w')
  })

  it('supports eager high-priority images', () => {
    render(<OptimizedImage src={SOURCE} alt="Hero" width="800" height="600" loading="eager" fetchPriority="high" />)
    const image = screen.getByRole('img', { name: 'Hero' })
    expect(image).toHaveAttribute('loading', 'eager')
    expect(image).toHaveAttribute('fetchpriority', 'high')
  })

  it('reveals on load without waiting for decode', async () => {
    // The fade used to be gated on `await image.decode()`, which serialised
    // [network -> decode -> state -> 300ms fade] and delayed every image on a
    // mid phone for no bandwidth benefit. It now reveals on `load` and kicks
    // decode off in the background (`decoding="async"` keeps it off the main
    // thread; the pulse skeleton covers the frame before the raster paints).
    let resolveDecode
    render(<OptimizedImage src={SOURCE} alt="Decoded" width="400" height="500" />)
    const image = screen.getByRole('img', { name: 'Decoded' })
    image.decode = vi.fn(() => new Promise((resolve) => { resolveDecode = resolve }))

    fireEvent.load(image)
    expect(image.parentElement).toHaveClass('optimized-image--loaded')
    expect(image.decode).toHaveBeenCalled()
    await act(async () => resolveDecode())
    expect(image.parentElement).toHaveClass('optimized-image--loaded')
  })

  it('reveals a loaded image when decode rejects', async () => {
    render(<OptimizedImage src={SOURCE} alt="Decode fallback" width="400" height="500" />)
    const image = screen.getByRole('img', { name: 'Decode fallback' })
    image.decode = vi.fn().mockRejectedValue(new Error('decode unavailable'))
    fireEvent.load(image)
    await waitFor(() => expect(image.parentElement).toHaveClass('optimized-image--loaded'))
  })

  it('falls back to the placeholder when a direct source errors', () => {
    render(<OptimizedImage src={SOURCE} alt="Fallback" width="400" height="500" />)
    const image = screen.getByRole('img', { name: 'Fallback' })

    fireEvent.error(image)
    expect(image).toHaveAttribute('src', '/images/product-unavailable.jpeg')
    expect(image).toHaveAttribute('data-melano-fallback', 'true')
  })

  it('walks proxy -> raw -> placeholder when the proxy errors', () => {
    render(<OptimizedImage src={SOURCE} alt="Proxied fallback" width="400" height="500" proxy />)
    const image = screen.getByRole('img', { name: 'Proxied fallback' })
    expect(image).toHaveAttribute('src', PROXIED_SOURCE)

    fireEvent.error(image)
    expect(image).toHaveAttribute('src', SOURCE)
    expect(image).not.toHaveAttribute('srcset')

    fireEvent.error(image)
    expect(image).toHaveAttribute('src', '/images/product-unavailable.jpeg')
  })

  it('does not arm the watchdog when the source is served directly', () => {
    // With the proxy off there is no intermediary to give up on: a slow origin
    // must be allowed to finish rather than be replaced by the placeholder.
    vi.useFakeTimers()
    try {
      render(<OptimizedImage src={SOURCE} alt="Direct" width="400" height="500" loadTimeoutMs={3000} />)
      const image = screen.getByRole('img', { name: 'Direct' })

      act(() => {
        vi.advanceTimersByTime(20_000)
      })
      expect(image).toHaveAttribute('src', SOURCE)
      expect(image).not.toHaveAttribute('data-melano-fallback')
    } finally {
      vi.useRealTimers()
    }
  })

  it('degrades to the raw origin when the proxied source hangs', () => {
    // A blocked image proxy blackholes the request: no load, no error. The
    // watchdog must swap to the raw origin before the user sees a blank card.
    vi.useFakeTimers()
    try {
      render(<OptimizedImage src={SOURCE} alt="Hung proxy" width="400" height="500" loadTimeoutMs={3000} proxy />)
      const image = screen.getByRole('img', { name: 'Hung proxy' })
      expect(image).toHaveAttribute('src', PROXIED_SOURCE)

      act(() => {
        vi.advanceTimersByTime(3000)
      })
      expect(image).toHaveAttribute('src', SOURCE)
      expect(isProxyHostDown('images.example.com')).toBe(true)
    } finally {
      vi.useRealTimers()
    }
  })

  it('cancels the watchdog once the image loads', () => {
    vi.useFakeTimers()
    try {
      render(<OptimizedImage src={SOURCE} alt="Loaded" width="400" height="500" loadTimeoutMs={3000} proxy />)
      const image = screen.getByRole('img', { name: 'Loaded' })

      fireEvent.load(image)

      act(() => {
        vi.advanceTimersByTime(10_000)
      })
      expect(image).toHaveAttribute('src', PROXIED_SOURCE)
    } finally {
      vi.useRealTimers()
    }
  })

  it('skips the proxy for later images on a host whose proxy failed', () => {
    // First card: the proxy errors. That records the origin host.
    const first = render(<OptimizedImage src={SOURCE} alt="First" width="400" height="500" proxy />)
    fireEvent.error(screen.getByRole('img', { name: 'First' }))
    first.unmount()

    // Second card, same origin host, different file: must go straight to the
    // origin rather than pay another failed proxy round trip.
    const sibling = 'https://images.example.com/another.jpg'
    render(<OptimizedImage src={sibling} alt="Second" width="400" height="500" proxy />)
    expect(screen.getByRole('img', { name: 'Second' })).toHaveAttribute('src', sibling)
  })
})
