// The RUM hook is opt-in (VITE_RUM_ENDPOINT): it must observe nothing and send
// nothing when the endpoint is absent (the default for this project), and send
// exactly one beacon on hide when it is configured.
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { initWebVitals } from './webVitals.js'

describe('initWebVitals', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_RUM_ENDPOINT', '')
    navigator.sendBeacon = vi.fn(() => true)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('is a no-op without an endpoint', () => {
    expect(() => initWebVitals()).not.toThrow()
    window.dispatchEvent(new Event('pagehide'))
    expect(navigator.sendBeacon).not.toHaveBeenCalled()
  })

  it('sends one beacon on pagehide when an endpoint is configured', () => {
    vi.stubEnv('VITE_RUM_ENDPOINT', 'https://rum.example.com/collect')
    initWebVitals()
    window.dispatchEvent(new Event('pagehide'))
    window.dispatchEvent(new Event('pagehide'))
    expect(navigator.sendBeacon).toHaveBeenCalledTimes(1)
    const [url, body] = navigator.sendBeacon.mock.calls[0]
    expect(url).toBe('https://rum.example.com/collect')
    expect(JSON.parse(body)).toMatchObject({ lcp: 0, cls: 0, inp: 0, path: '/' })
  })
})
