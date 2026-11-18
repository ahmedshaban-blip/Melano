// Verifies that an image URL can actually be DISPLAYED on this store, i.e. that
// its host does not block embedded (cross-site) requests.
//
// Why this exists: several catalogue images come from shops with hotlink
// protection. They answer 200/image to a direct visit (which is why the admin
// can open them, and why they "work" in isolation) but return 403 text/html to
// a request carrying a foreign `Referer` — exactly what a <img> on this site
// sends. The browser then blocks the response (ERR_BLOCKED_BY_ORB) and the
// storefront silently shows the placeholder. No server-side check catches this:
// it depends on the Referer, so it must be measured the way the storefront
// loads it — in the browser, as an <img>.
//
// The only reliable signal from the page is "did the <img> produce pixels".
// HTTP status is not observable for a cross-origin image, and `fetch` with
// `mode: 'no-cors'` returns an opaque response that says nothing.

/** A protected host can hang before failing, so a timeout is required. */
export const IMAGE_CHECK_TIMEOUT_MS = 8000

export const IMAGE_UNREACHABLE_MESSAGE = 'برجاء تغيير لينك الصورة واختيار صورة أخري'

// Channel other tabs listen on to learn that a product image was fixed, so the
// audit list can drop the row without a full re-scan.
export const PRODUCT_IMAGE_FIXED_CHANNEL = 'product-image-fixed'

/**
 * Loads `url` as an <img> from the current page (so it carries this site's
 * Referer, exactly like a product card) and reports whether pixels arrived.
 *
 * Local paths, `data:`/`blob:` URLs and relative sources are always considered
 * usable — there is no remote host to refuse them.
 *
 * Distinguishes two failure modes so the UI can be honest about them:
 * - `'error'`   — the host answered but refused the image (hotlink → 403/ORB),
 *                 or the URL is not an image at all. The link is broken.
 * - `'timeout'` — nothing came back in time. Could be a blocked host, or just a
 *                 slow/offline network, so it is NOT proof the link is broken.
 *
 * @param {string} url
 * @param {{ timeoutMs?: number }} [options]
 * @returns {Promise<{ ok: boolean, reason?: 'timeout' | 'error' }>}
 */
export function verifyImageDisplays(url, options = {}) {
  const timeoutMs = options.timeoutMs ?? IMAGE_CHECK_TIMEOUT_MS

  if (typeof url !== 'string' || !url.trim()) {
    return Promise.resolve({ ok: false, reason: 'error' })
  }

  const trimmed = url.trim()
  // Data/blob/local sources cannot be hotlink-protected.
  if (/^(?:data:|blob:)/i.test(trimmed) || !/^[a-z][a-z\d+.-]*:/i.test(trimmed)) {
    return Promise.resolve({ ok: true })
  }

  return new Promise((resolve) => {
    const image = new Image()
    let settled = false
    const finish = (result) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      image.onload = null
      image.onerror = null
      resolve(result)
    }

    const timer = setTimeout(() => finish({ ok: false, reason: 'timeout' }), timeoutMs)

    image.onload = () => finish(image.naturalWidth > 0 ? { ok: true } : { ok: false, reason: 'error' })
    image.onerror = () => finish({ ok: false, reason: 'error' })
    image.referrerPolicy = 'strict-origin-when-cross-origin'
    image.src = trimmed
  })
}
