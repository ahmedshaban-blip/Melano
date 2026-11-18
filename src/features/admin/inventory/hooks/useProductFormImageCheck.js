import { useEffect, useState } from 'react'
import { verifyImageDisplays } from '../services/imageUrlVerification.js'
import { isValidHttpUrl } from './productFormUrl.js'

/**
 * Debounced image-link verification: once the admin stops typing a remote URL,
 * load it exactly as the storefront would and flag a host that refuses to serve
 * it (hotlink protection / ORB). Only async work lives here — the displayed
 * status is derived during render from the url + this result, so there is no
 * synchronous setState in the effect body.
 *
 * `imageCheckStatus` is 'idle' | 'checking' | 'valid' | 'invalid' — it drives
 * the inline hint next to the URL field so the admin learns a link is unusable
 * before saving.
 */
export function useProductFormImageCheck({ externalImageUrl, uploadedImageFile }) {
  // Result of the async display-probe for the CURRENT url, tagged with the url
  // it belongs to so a stale result can never describe a newer link.
  const [imageCheckResult, setImageCheckResult] = useState(null)

  useEffect(() => {
    const url = externalImageUrl.trim()
    const shouldCheck = !uploadedImageFile && url && isValidHttpUrl(url)
    if (!shouldCheck) return undefined

    let cancelled = false
    const timer = setTimeout(async () => {
      const result = await verifyImageDisplays(url)
      if (!cancelled) setImageCheckResult({ url, ok: result.ok })
    }, 600)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [externalImageUrl, uploadedImageFile])

  const imageCheckStatus = (() => {
    if (uploadedImageFile) return 'idle'
    const url = externalImageUrl.trim()
    if (!url || !isValidHttpUrl(url)) return 'idle'
    if (imageCheckResult?.url === url) return imageCheckResult.ok ? 'valid' : 'invalid'
    return 'checking'
  })()

  return { imageCheckResult, setImageCheckResult, imageCheckStatus }
}
