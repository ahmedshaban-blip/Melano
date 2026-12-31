/* Host-native resize parameters for remote product images. These stay on the
   origin (no wsrv hop, works on Egyptian networks) and only cover hosts whose
   resize URLs were verified against live responses (see .perf/probe-*.cjs).
   Anything else is returned unchanged so OptimizedImage still loads the original. */
const SHOPIFY_HOSTS = new Set(['www.alba-egypt.com', 'alba-egypt.com', 'cdn.shopify.com'])

/* Widths proven to return a genuinely smaller image on each host; requesting an
   unverified width either 404s (stuhm 200/768/800+) or silently returns the
   full-size original (noon 150/300/600/800), which would put a lying entry in
   the srcset. Unverified widths fall through to the untransformed source. */
const STUHM_WIDTHS = new Set([150, 300, 400, 600])
const NOON_WIDTHS = new Set([200, 400])

function setWidth(url, width) {
  url.searchParams.set('width', String(width))
  return url.toString()
}

export function hostTransformedImageUrl(source, width) {
  if (typeof source !== 'string' || !Number.isInteger(width) || width <= 0) return source
  let parsed
  try {
    parsed = new URL(source)
  } catch {
    return source
  }
  if (!/^https?:$/i.test(parsed.protocol)) return source
  const host = parsed.hostname.toLowerCase()

  if (host === 'stuhm.com' || host === 'www.stuhm.com') {
    // WordPress generated suffix, verified for square WebP uploads.
    if (!/\.webp$/i.test(parsed.pathname) || !STUHM_WIDTHS.has(width)) return source
    parsed.pathname = parsed.pathname.replace(/\.webp$/i, `-${width}x${width}.webp`)
    return parsed.toString()
  }
  // Shopify's CDN resizes for any width (verified 150-800; larger answers with
  // the original bytes, which is equivalent to no transform).
  if (SHOPIFY_HOSTS.has(host)) return setWidth(parsed, width)
  if ((host === 'f.nooncdn.com' || host.endsWith('.nooncdn.com')) && NOON_WIDTHS.has(width)) {
    parsed.searchParams.set('format', 'webp')
    return setWidth(parsed, width)
  }
  return source
}
