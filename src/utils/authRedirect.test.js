import { describe, it, expect } from 'vitest'
import { buildAuthRedirectDestination } from './authRedirect.js'

describe('buildAuthRedirectDestination', () => {
  it('returns defaultPath when no returnTo or phone provided', () => {
    expect(buildAuthRedirectDestination(null, null, '/account')).toBe('/account')
    expect(buildAuthRedirectDestination('', '', '/admin')).toBe('/admin')
  })

  it('appends phone parameter to default path when returnTo is empty', () => {
    expect(buildAuthRedirectDestination(null, '01012345678', '/account')).toBe('/account?phone=01012345678')
  })

  it('appends phone parameter to valid returnTo path', () => {
    expect(buildAuthRedirectDestination('/checkout/shipping', '01012345678')).toBe('/checkout/shipping?phone=01012345678')
  })

  it('preserves existing query parameters in returnTo and appends phone', () => {
    expect(buildAuthRedirectDestination('/search?q=cream&notify=1', '01012345678')).toBe('/search?q=cream&notify=1&phone=01012345678')
  })

  it('preserves phone parameter already inside returnTo', () => {
    expect(buildAuthRedirectDestination('/account?phone=01099999999', '01012345678')).toBe('/account?phone=01099999999')
  })

  it('rejects external/malicious URLs and falls back to defaultPath with phone appended', () => {
    expect(buildAuthRedirectDestination('https://malicious.example.com', '01012345678', '/account')).toBe('/account?phone=01012345678')
    expect(buildAuthRedirectDestination('//malicious.example.com', '01012345678', '/account')).toBe('/account?phone=01012345678')
  })

  it('routes admin users to /admin when returnTo is customer path like /account', () => {
    expect(buildAuthRedirectDestination('/account', null, '/admin', true)).toBe('/admin')
    expect(buildAuthRedirectDestination('/checkout/shipping', null, '/admin', true)).toBe('/admin')
  })

  it('preserves admin sub-route when returnTo starts with /admin for admin users', () => {
    expect(buildAuthRedirectDestination('/admin/inventory', null, '/admin', true)).toBe('/admin/inventory')
  })
})
