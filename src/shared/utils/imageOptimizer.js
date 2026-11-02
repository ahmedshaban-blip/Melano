export const IMAGE_PROXY_ORIGIN = 'https://wsrv.nl/'
export const DEFAULT_IMAGE_WIDTH = 800
export const DEFAULT_IMAGE_QUALITY = 75

const REMOTE_PROTOCOL = /^https?:$/i
const SVG_PATH = /\.svg(?:$|[?#])/i

// Jetpack/Photon image CDN hosts (`i0.wp.com` … `i3.wp.com`). The real origin is
// the first path segment: `https://i0.wp.com/<host>/<path>` proxies `<host>/<path>`.
// wsrv.nl REFUSES these hosts outright (live: HTTP 400), so an image served
// through them could only ever come back as its full-size original (measured
// 99KB) while the origin itself compresses to ~17KB through wsrv. Unwrapping the
// host first turns a wasted full-size download into a normal optimized one.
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
  return `https://${originHost}${originPath}`
}

function normalizeInteger(value, fallback, minimum, maximum) {
  const parsed = typeof value === 'string' ? Number(value) : value
  if (!Number.isFinite(parsed) || parsed < minimum) return fallback
  return Math.min(Math.round(parsed), maximum)
}

/**
 * Proxies a remote raster image through wsrv.nl without changing the value
 * persisted by the application. Local, inline, SVG, blob and wsrv sources are
 * intentionally returned unchanged.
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

  // Point wsrv at the real origin when the source sits behind a Photon CDN host
  // it refuses to fetch. `upstream` is the URL wsrv will try.
  const unwrapped = unwrapPhotonSource(parsed)
  const upstream = unwrapped || trimmed

  const width = normalizeInteger(options.width, DEFAULT_IMAGE_WIDTH, 1, 5000)
  const quality = normalizeInteger(options.quality, DEFAULT_IMAGE_QUALITY, 1, 100)

  // Deliberately NO `default=` parameter. wsrv is not able to fetch or transform
  // every source (measured live: Photon hosts and some shops answer 4xx to wsrv
  // while the origin itself is reachable) — and when it cannot, `default` made
  // wsrv proxy the FULL-SIZE original (measured 251KB, ~1.4s) instead of failing.
  // Without `default`, wsrv fails fast (measured 60-370ms) and `OptimizedImage`
  // then fetches the same original straight from the host (measured 355ms),
  // which is strictly faster and never routes a large file through a cold proxy.
  // The source itself is where the size must be reduced (compress on upload);
  // a proxy that cannot reach it cannot help.
  const encoded = encodeURIComponent(upstream)
  return `${IMAGE_PROXY_ORIGIN}?url=${encoded}&w=${width}&output=webp&q=${quality}&af=true`
}
