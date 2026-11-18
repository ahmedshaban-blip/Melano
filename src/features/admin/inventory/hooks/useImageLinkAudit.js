import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { productRow, productRows } from '../../../catalog/index.js'
import {
  PRODUCT_IMAGE_FIXED_CHANNEL,
  verifyImageDisplays,
} from '../services/imageUrlVerification.js'
import { subscribeToChannel } from '../../../../shared/utils/crossTabSync.js'

// How many images to probe at once. Each probe loads a real image in the
// browser; too many at once floods a slow connection and skews timeouts.
const AUDIT_CONCURRENCY = 4

/**
 * One product image that needs attention.
 * @typedef {{
 *   id: string,
 *   title: string,
 *   url: string,
 *   state: 'broken' | 'unverified',
 *   reason?: 'timeout' | 'error',
 * }} AuditFinding
 */

/**
 * Scans every product's first image URL the way the storefront loads it and
 * keeps a working queue of the ones needing attention.
 *
 * The queue self-heals: when a product is fixed in another tab, that product is
 * dropped from the list here (via cross-tab sync), so the admin never has to
 * re-run the whole scan. See PRODUCT_IMAGE_FIXED_CHANNEL.
 *
 * Read-only with respect to the catalogue — it never writes products.
 */
export function useImageLinkAudit() {
  const [isAuditing, setIsAuditing] = useState(false)
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const [findings, setFindings] = useState(/** @type {AuditFinding[]} */ ([]))
  const [auditedCount, setAuditedCount] = useState(0)
  const [auditError, setAuditError] = useState('')
  const [hasRun, setHasRun] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)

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

  const runAudit = useCallback(async () => {
    setIsAuditing(true)
    setAuditError('')
    setFindings([])
    setCurrentIndex(0)
    setProgress({ done: 0, total: 0 })

    try {
      const products = await productRows()
      const targets = products
        .map((product) => ({ id: product.id, title: product.title, url: product.image_urls?.[0] }))
        .filter((item) => typeof item.url === 'string' && item.url.trim())

      setProgress({ done: 0, total: targets.length })

      /** @type {AuditFinding[]} */
      const found = []
      let done = 0
      let index = 0

      await Promise.all(Array.from({ length: AUDIT_CONCURRENCY }, async () => {
        while (index < targets.length) {
          const current = targets[index]
          index += 1
          const result = await verifyImageDisplays(current.url)
          if (!result.ok) {
            found.push({
              ...current,
              state: result.reason === 'timeout' ? 'unverified' : 'broken',
              reason: result.reason,
            })
          }
          done += 1
          setProgress({ done, total: targets.length })
        }
      }))

      // Broken first (definite), then unverified (needs a retry).
      found.sort((a, b) => (a.state === b.state ? 0 : a.state === 'broken' ? -1 : 1))
      setFindings(found)
      setAuditedCount(targets.length)
      setHasRun(true)
    } catch (error) {
      setAuditError(error?.message || 'تعذر فحص روابط الصور.')
    } finally {
      setIsAuditing(false)
    }
  }, [])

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
  }, [findings, removeProduct])

  // Keep the cursor valid as the queue shrinks.
  const safeIndex = findings.length === 0 ? 0 : Math.min(currentIndex, findings.length - 1)
  const currentFinding = findings[safeIndex] ?? null
  const brokenCount = useMemo(() => findings.filter((f) => f.state === 'broken').length, [findings])

  const goNext = useCallback(() => {
    setCurrentIndex((index) => (findingsRef.current.length === 0 ? 0 : (index + 1) % findingsRef.current.length))
  }, [])

  const goPrevious = useCallback(() => {
    setCurrentIndex((index) => (
      findingsRef.current.length === 0 ? 0 : (index - 1 + findingsRef.current.length) % findingsRef.current.length
    ))
  }, [])

  const setCurrentProduct = useCallback((productId) => {
    setCurrentIndex(findingsRef.current.findIndex((item) => item.id === productId))
  }, [])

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
  }, [removeProduct])

  return {
    isAuditing,
    progress,
    findings,
    brokenCount,
    auditedCount,
    auditError,
    hasRun,
    currentFinding,
    currentIndex: safeIndex,
    runAudit,
    goNext,
    goPrevious,
    setCurrentProduct,
    retryFinding,
    refreshProduct,
  }
}
