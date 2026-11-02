export const IMAGE_PROXY_ORIGIN = 'https://wsrv.nl/'
export const DEFAULT_IMAGE_WIDTH = 800
export const DEFAULT_IMAGE_QUALITY = 75

const REMOTE_PROTOCOL = /^https?:$/i
const SVG_PATH = /\.svg(?:$|[?#])/i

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

  const width = normalizeInteger(options.width, DEFAULT_IMAGE_WIDTH, 1, 5000)
  const quality = normalizeInteger(options.quality, DEFAULT_IMAGE_QUALITY, 1, 100)

  return `${IMAGE_PROXY_ORIGIN}?url=${encodeURIComponent(trimmed)}&w=${width}&output=webp&q=${quality}&af=true`
}
