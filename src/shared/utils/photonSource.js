import { PHOTON_HOST } from './imageOptimizer.constants.js'

// Unwrap a Jetpack/Photon CDN URL to the real origin it proxies, or `null` when
// the URL is not a Photon one / its first path segment is not a real hostname.
export function unwrapPhotonSource(parsed) {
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
