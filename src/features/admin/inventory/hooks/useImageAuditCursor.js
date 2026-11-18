import { useCallback, useMemo, useState } from 'react'

/**
 * Owns the queue cursor: navigation between findings, the current finding, and
 * the derived counts. Keep the cursor valid as the queue shrinks.
 */
export function useImageAuditCursor({ findings, findingsRef }) {
  const [currentIndex, setCurrentIndex] = useState(0)

  const goNext = useCallback(() => {
    setCurrentIndex((index) => (findingsRef.current.length === 0 ? 0 : (index + 1) % findingsRef.current.length))
  }, [findingsRef])

  const goPrevious = useCallback(() => {
    setCurrentIndex((index) => (
      findingsRef.current.length === 0 ? 0 : (index - 1 + findingsRef.current.length) % findingsRef.current.length
    ))
  }, [findingsRef])

  const setCurrentProduct = useCallback((productId) => {
    setCurrentIndex(findingsRef.current.findIndex((item) => item.id === productId))
  }, [findingsRef])

  const safeIndex = findings.length === 0 ? 0 : Math.min(currentIndex, findings.length - 1)
  const currentFinding = findings[safeIndex] ?? null
  const brokenCount = useMemo(() => findings.filter((f) => f.state === 'broken').length, [findings])

  return { currentIndex: safeIndex, setCurrentIndex, goNext, goPrevious, setCurrentProduct, currentFinding, brokenCount }
}
