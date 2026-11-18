import { useCallback } from 'react'
import { productRow } from '../../../catalog/index.js'
import { verifyImageDisplays } from '../services/imageUrlVerification.js'

/** Retries a single finding, and refreshes one product returning from its edit tab. */
export function useImageAuditRepair({ findings, setFindings, removeProduct }) {
  const retryFinding = useCallback(async (productId) => {
    const finding = findings.find((item) => item.id === productId)
    if (!finding) return
    const result = await verifyImageDisplays(finding.url)
    if (result.ok) {
      removeProduct(productId)
      return
    }
    setFindings((current) => current.map((item) => (
      item.id === productId
        ? { ...item, state: result.reason === 'timeout' ? 'unverified' : 'broken', reason: result.reason }
        : item
    )))
  }, [findings, removeProduct, setFindings])

  // Refresh a single product when returning from its edit tab (fallback for a
  // missed broadcast on browsers without BroadcastChannel).
  const refreshProduct = useCallback(async (productId) => {
    try {
      const row = await productRow(productId)
      const url = row?.image_urls?.[0]
      if (!url) {
        // Image removed entirely: nothing left to display, drop it.
        removeProduct(productId)
        return
      }
      const result = await verifyImageDisplays(url)
      if (result.ok) {
        removeProduct(productId)
        return
      }
      setFindings((current) => current.map((item) => (
        item.id === productId
          ? { ...item, url, state: result.reason === 'timeout' ? 'unverified' : 'broken', reason: result.reason }
          : item
      )))
    } catch {
      // Leave the row as-is; the admin can retry.
    }
  }, [removeProduct, setFindings])

  return { retryFinding, refreshProduct }
}
