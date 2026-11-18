import { useEffect, useRef, useState } from 'react'

/**
 * Delight at the commitment moment: when an add-to-cart for this product
 * finishes, acknowledge it on the button itself for a beat instead of only
 * firing a page-level banner. Driven by the adding lifecycle so it stays
 * truthful — it never celebrates before the cart write resolves.
 */
export function useAddToCartConfirmation(isAdding, isInCart) {
  const [showConfirmed, setShowConfirmed] = useState(false)
  const wasAddingRef = useRef(false)

  useEffect(() => {
    const justFinished = wasAddingRef.current && !isAdding
    wasAddingRef.current = isAdding
    if (!justFinished || !isInCart) return undefined

    setShowConfirmed(true)
    const timeoutId = window.setTimeout(() => setShowConfirmed(false), 1900)
    return () => window.clearTimeout(timeoutId)
  }, [isAdding, isInCart])

  return showConfirmed
}
