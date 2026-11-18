// Image URL strategy.
//
// The storefront used to route EVERY remote product image through the wsrv.nl
// proxy, unconditionally, for WebP conversion and resizing. That was the root
// cause of "images only load with VPN / some never appear": on networks where
// wsrv.nl is blocked or throttled (measured on an Egyptian ISP) the <img> either
// hangs or fails, and the image never renders. No amount of client-side fallback
// fixes a mandatory third-party hop that the user's network cannot reach.
//
// The proxy is therefore OFF by default: sources are returned as-is and the
// browser fetches them straight from their origin. Set
// `VITE_IMAGE_PROXY=wsrv` (see .env) to re-enable it for a network where the
// proxy is reachable and the size win is worth it.
//
// Lossless of note: the *best* fix is to store already-optimized WebP copies on
// our own origin (Supabase Storage). Until that exists, serving the full-size
// original is the reliable choice — a slightly larger image that always loads
// beats an optimized one that sometimes never does.

import { isProxyHostDown } from './imageProxyBreaker.js'

export const IMAGE_PROXY_ORIGIN = 'https://wsrv.nl/'
export const DEFAULT_IMAGE_WIDTH = 800
export const DEFAULT_IMAGE_QUALITY = 75

const REMOTE_PROTOCOL = /^https?:$/i
const SVG_PATH = /\.svg(?:$|[?#])/i

// Jetpack/Photon image CDN hosts (`i0.wp.com` … `i3.wp.com`). The real origin is
// the first path segment: `https://i0.wp.com/<host>/<path>` serves `<host>/<path>`.
// These hosts are a pointless extra redirect hop, so unwrap them regardless of
// whether the proxy is on: the direct origin is what we actually want to load.
const PHOTON_HOST = /^i[0-3]\.wp\.com$/i

function unwrapPhotonSource(parsed) {
  if (!PHOTON_HOST.test(parsed.hostname)) return null
  // pathname is `/<origin-host>/<origin-path...>`; drop the leading slash.
  const rest = parsed.pathname.replace(/^\/+/, '')
  const slash = rest.indexOf('/')
  if (slash <= 0) return null
  const originHost = rest.slice(0, slash)
  // Only unwrap when the first segment looks like a hostname.
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(originHost)) return null
  const originPath = rest.slice(slash)
  // Keep the query string: Photon URLs carry required transform params
  // (`?fit=700%2C700&ssl=1`) that some origins need to serve the right bytes.
  return `https://${originHost}${originPath}${parsed.search}`
}

function normalizeInteger(value, fallback, minimum, maximum) {
  const parsed = typeof value === 'string' ? Number(value) : value
  if (!Number.isFinite(parsed) || parsed < minimum) return fallback
  return Math.min(Math.round(parsed), maximum)
}

// Read once at module load. `import.meta.env` is replaced at build time; in a
// plain Node context (the perf-lab probes) it is undefined, which correctly
// falls back to "proxy off".
const PROXY_MODE = (import.meta?.env?.VITE_IMAGE_PROXY || 'off').toLowerCase()

/**
 * @returns {boolean} True when the wsrv.nl proxy should be used.
 */
export function isImageProxyEnabled() {
  return PROXY_MODE === 'wsrv'
}

/**
 * Resolves the URL an image should actually load from.
 *
 * With the proxy disabled (default) this returns the source itself — pointing
 * Photon CDN sources at their real origin first. With it enabled it returns the
 * wsrv.nl URL. Local, inline, SVG, blob and already-proxied sources are always
 * returned unchanged.
 *
 * @param {string} source
 * @param {{ width?: number, quality?: number, proxy?: boolean }} [options]
 *   `proxy` overrides the build-time mode, for tests and callers that need a
 *   specific strategy regardless of configuration.
 * @returns {string|undefined}
 */
export function optimizeImageUrl(source, options = {}) {
  if (typeof source !== 'string') return undefined

  const trimmed = source.trim()
  if (!trimmed || SVG_PATH.test(trimmed)) return trimmed || undefined
  if (/^(?:data:|blob:)/i.test(trimmed) || !/^[a-z][a-z\d+.-]*:/i.test(trimmed)) {
    return trimmed
  }

  let parsed
  try {
    parsed = new URL(trimmed)
  } catch {
    return trimmed
  }

  if (!REMOTE_PROTOCOL.test(parsed.protocol) || parsed.hostname.toLowerCase() === 'wsrv.nl') {
    return trimmed
  }

  // Unwrapping Photon is beneficial both ways: it removes a redirect hop for the
  // direct download and gives wsrv an origin it will actually fetch.
  const unwrapped = unwrapPhotonSource(parsed)
  const direct = unwrapped || trimmed

  const useProxy = typeof options.proxy === 'boolean' ? options.proxy : isImageProxyEnabled()
  if (!useProxy) {
    return direct
  }

  // Circuit breaker: in proxy mode, a host wsrv has already failed for this
  // session is served directly instead of paying another failed round trip.
  const originHost = unwrapped ? new URL(direct).hostname : parsed.hostname
  if (isProxyHostDown(originHost)) {
    return direct
  }

  const width = normalizeInteger(options.width, DEFAULT_IMAGE_WIDTH, 1, 5000)
  const quality = normalizeInteger(options.quality, DEFAULT_IMAGE_QUALITY, 1, 100)

  // Deliberately NO `default=` parameter: when wsrv cannot fetch a source it
  // would otherwise proxy the FULL-SIZE original through a cold proxy instead of
  // failing fast. A fast failure lets OptimizedImage fall back to the origin.
  const encoded = encodeURIComponent(direct)
  return `${IMAGE_PROXY_ORIGIN}?url=${encoded}&w=${width}&output=webp&q=${quality}&af=true`
}
