import { beforeEach, describe, expect, it } from 'vitest'
import {
  isProxyHostDown,
  markProxyHostDown,
  resetProxyHosts,
} from './imageProxyBreaker.js'
import { optimizeImageUrl, IMAGE_PROXY_ORIGIN } from './imageOptimizer.js'

const REMOTE = 'https://shop.example.com/images/cream.jpg'

describe('imageProxyBreaker', () => {
  beforeEach(() => {
    resetProxyHosts()
  })

  it('starts with no hosts marked down', () => {
    expect(isProxyHostDown('shop.example.com')).toBe(false)
  })

  it('records a host and reports it down, case-insensitively', () => {
    markProxyHostDown('Shop.Example.com')
    expect(isProxyHostDown('shop.example.com')).toBe(true)
    expect(isProxyHostDown('SHOP.EXAMPLE.COM')).toBe(true)
  })

  it('ignores empty hosts', () => {
    markProxyHostDown('')
    markProxyHostDown(null)
    expect(isProxyHostDown('')).toBe(false)
  })

  it('is idempotent', () => {
    markProxyHostDown('shop.example.com')
    markProxyHostDown('shop.example.com')
    expect(isProxyHostDown('shop.example.com')).toBe(true)
  })
})

describe('optimizeImageUrl with the circuit breaker (proxy on)', () => {
  beforeEach(() => {
    resetProxyHosts()
  })

  it('proxies a healthy remote source', () => {
    expect(optimizeImageUrl(REMOTE, { width: 400, proxy: true })).toContain(IMAGE_PROXY_ORIGIN)
  })

  it('serves a down host directly instead of proxying', () => {
    markProxyHostDown('shop.example.com')
    expect(optimizeImageUrl(REMOTE, { width: 400, proxy: true })).toBe(REMOTE)
  })

  it('is irrelevant when the proxy is off', () => {
    markProxyHostDown('shop.example.com')
    expect(optimizeImageUrl(REMOTE, { width: 400, proxy: false })).toBe(REMOTE)
  })

  it('leaves local and already-proxied sources untouched either way', () => {
    markProxyHostDown('shop.example.com')
    expect(optimizeImageUrl('/images/product-unavailable.jpeg')).toBe('/images/product-unavailable.jpeg')
    expect(optimizeImageUrl(`${IMAGE_PROXY_ORIGIN}?url=x`, { width: 400 })).toBe(`${IMAGE_PROXY_ORIGIN}?url=x`)
  })

  it('keys on the unwrapped Photon origin, not the Photon host', () => {
    const photon = 'https://i0.wp.com/shop.example.com/wp-content/uploads/2024/01/product.jpg?fit=800%2C800&ssl=1'
    // Mark the real origin down; the proxy is then skipped for this source.
    markProxyHostDown('shop.example.com')
    expect(optimizeImageUrl(photon, { width: 400, proxy: true }))
      .toBe('https://shop.example.com/wp-content/uploads/2024/01/product.jpg?fit=800%2C800&ssl=1')
  })

  it('unwraps the Photon origin (with its query) when proxying', () => {
    const photon = 'https://i0.wp.com/shop.example.com/wp-content/uploads/2024/01/product.jpg?fit=800%2C800&ssl=1'
    const proxied = optimizeImageUrl(photon, { width: 400, proxy: true })
    const upstream = decodeURIComponent(new URL(proxied).searchParams.get('url'))
    expect(upstream).toBe('https://shop.example.com/wp-content/uploads/2024/01/product.jpg?fit=800,800&ssl=1')
    expect(upstream).not.toContain('i0.wp.com')
  })
})
