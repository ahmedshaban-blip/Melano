import { useCallback, useEffect, useRef, useState } from 'react'
import { PRODUCT_IMAGE_FIXED_CHANNEL, verifyImageDisplays } from '../services/imageUrlVerification.js'
import { subscribeToChannel } from '../../../../shared/utils/crossTabSync.js'

/**
 * Holds the audit queue and the audit-running flag, and keeps the queue
 * self-healing: a product fixed in another tab is dropped here via cross-tab
 * sync, with a focus-time re-check as a fallback for missed broadcasts, so the
 * admin never has to re-run the whole scan.
 */
export function useImageAuditQueue() {
  const [isAuditing, setIsAuditing] = useState(false)
  const [findings, setFindings] = useState([])

  // Read inside the sync/callback handlers without re-subscribing or
  // re-creating callbacks on every change.
  const findingsRef = useRef(findings)
  useEffect(() => {
    findingsRef.current = findings
  }, [findings])

  const removeProduct = useCallback((productId) => {
    setFindings((current) => current.filter((finding) => finding.id !== productId))
  }, [])

  // Cross-tab: a successful save elsewhere means the product's image is now
  // verified (the save path itself blocks hostile links), so drop it.
  useEffect(() => {
    const unsubscribe = subscribeToChannel(PRODUCT_IMAGE_FIXED_CHANNEL, (payload) => {
      if (payload && typeof payload.productId === 'string') removeProduct(payload.productId)
    })
    return unsubscribe
  }, [removeProduct])

  // Fallback for missed broadcasts: when the tab regains focus, re-check the
  // queued URLs so genuinely-fixed products still drop out.
  useEffect(() => {
    if (findings.length === 0 || isAuditing) return undefined

    let cancelled = false
    const recheck = async () => {
      if (document.visibilityState !== 'visible') return
      const snapshot = findingsRef.current
      if (snapshot.length === 0) return

      const results = await Promise.all(
        snapshot.map(async (finding) => ({
          id: finding.id,
          ok: (await verifyImageDisplays(finding.url)).ok,
        })),
      )
      if (cancelled) return
      const fixedIds = new Set(results.filter((r) => r.ok).map((r) => r.id))
      if (fixedIds.size > 0) {
        setFindings((current) => current.filter((finding) => !fixedIds.has(finding.id)))
      }
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible') recheck()
    }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('focus', recheck)

    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('focus', recheck)
    }
  }, [findings.length, isAuditing])

  return { findings, setFindings, findingsRef, isAuditing, setIsAuditing, removeProduct }
}
