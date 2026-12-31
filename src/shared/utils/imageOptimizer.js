// Strategy constants and the full "why" live in imageOptimizer.constants.js.
import { isProxyHostDown } from './imageProxyBreaker.js'
import {
    DEFAULT_IMAGE_QUALITY,
    DEFAULT_IMAGE_WIDTH,
    IMAGE_PROXY_ORIGIN,
    REMOTE_PROTOCOL,
    SVG_PATH,
    isImageProxyEnabled,
    normalizeInteger,
} from './imageOptimizer.constants.js'
import { unwrapPhotonSource } from './photonSource.js'
import { hostTransformedImageUrl } from './imageHostTransforms.js'

// Keep the strategy constants/predicate resolvable from this stable entry point.
export {
    DEFAULT_IMAGE_QUALITY,
    DEFAULT_IMAGE_WIDTH,
    IMAGE_PROXY_ORIGIN,
    isImageProxyEnabled,
} from './imageOptimizer.constants.js'

/**
 * Resolves the URL an image should actually load from. With the proxy disabled
 * (default) this returns the source itself, after pointing Photon CDN sources at
 * their real origin. With it enabled it returns the wsrv.nl URL. Local, inline,
 * SVG, blob and already-proxied sources are always returned unchanged.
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
    const width = normalizeInteger(options.width, DEFAULT_IMAGE_WIDTH, 1, 5000)
    if (!useProxy) {
        return hostTransformedImageUrl(direct, width)
    }

    // Circuit breaker: in proxy mode, a host wsrv has already failed for this
    // session is served directly instead of paying another failed round trip.
    const originHost = unwrapped ? new URL(direct).hostname : parsed.hostname
    if (isProxyHostDown(originHost)) {
        return direct
    }

    const quality = normalizeInteger(options.quality, DEFAULT_IMAGE_QUALITY, 1, 100)

    // Deliberately NO `default=` parameter: when wsrv cannot fetch a source it
    // would otherwise proxy the FULL-SIZE original through a cold proxy instead of
    // failing fast. A fast failure lets OptimizedImage fall back to the origin.
    const encoded = encodeURIComponent(direct)
    return `${IMAGE_PROXY_ORIGIN}?url=${encoded}&w=${width}&output=webp&q=${quality}&af=true`
}
