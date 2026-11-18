import { useCallback, useState } from 'react'
import { productRows } from '../../../catalog/index.js'
import { AUDIT_CONCURRENCY } from './imageAuditConstants.js'
import { verifyImageDisplays } from '../services/imageUrlVerification.js'

/** Scans every product's first image URL the way the storefront loads it. */
export function useImageAuditRun({ setIsAuditing, setFindings, setCurrentIndex }) {
  const [progress, setProgress] = useState({ done: 0, total: 0 })
  const [auditedCount, setAuditedCount] = useState(0)
  const [auditError, setAuditError] = useState('')
  const [hasRun, setHasRun] = useState(false)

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
  }, [setIsAuditing, setFindings, setCurrentIndex])

  return { progress, auditedCount, auditError, hasRun, runAudit }
}
