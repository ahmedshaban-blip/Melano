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
// browser fetches them straight from their origin. Set `VITE_IMAGE_PROXY=wsrv`
// (see .env) to re-enable it for a network where the proxy is reachable and the
// size win is worth it.
//
// Lossless of note: the *best* fix is to store already-optimized WebP copies on
// our own origin (Supabase Storage). Until that exists, serving the full-size
// original is the reliable choice — a slightly larger image that always loads
// beats an optimized one that sometimes never does.
export const IMAGE_PROXY_ORIGIN = 'https://wsrv.nl/'
export const DEFAULT_IMAGE_WIDTH = 800
export const DEFAULT_IMAGE_QUALITY = 75

export const REMOTE_PROTOCOL = /^https?:$/i
export const SVG_PATH = /\.svg(?:$|[?#])/i

// Jetpack/Photon image CDN hosts (`i0.wp.com` … `i3.wp.com`). The real origin is
// the first path segment: `https://i0.wp.com/<host>/<path>` serves `<host>/<path>`.
// These hosts are a pointless extra redirect hop, so unwrap them regardless of
// whether the proxy is on: the direct origin is what we actually want to load.
export const PHOTON_HOST = /^i[0-3]\.wp\.com$/i

// Read once at module load. `import.meta.env` is replaced at build time; in a
// plain Node context (the perf-lab probes) it is undefined, which correctly
// falls back to "proxy off".
export const PROXY_MODE = (import.meta?.env?.VITE_IMAGE_PROXY || 'off').toLowerCase()

/**
 * @returns {boolean} True when the wsrv.nl proxy should be used.
 */
export function isImageProxyEnabled() {
    return PROXY_MODE === 'wsrv'
}

export function normalizeInteger(value, fallback, minimum, maximum) {
    const parsed = typeof value === 'string' ? Number(value) : value
    if (!Number.isFinite(parsed) || parsed < minimum) return fallback
    return Math.min(Math.round(parsed), maximum)
}
