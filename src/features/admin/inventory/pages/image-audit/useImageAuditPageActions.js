import { useCallback, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

/**
 * Page-level actions for the image audit: open a product editor in a NEW tab
 * (so this queue survives), remember which product was opened for the focus
 * reconciliation, and return to the inventory.
 */
export function useImageAuditPageActions({ refreshProduct }) {
  const navigate = useNavigate()

  // "إصلاح" opens the product editor in a NEW tab so this queue survives.
  const openEditor = useCallback((productId) => {
    window.open(`/admin/inventory/${productId}/edit`, '_blank', 'noopener,noreferrer')
  }, [])

  // Returning to this tab after a fix: reconcile the product that was open, in
  // case the cross-tab broadcast was missed.
  useEffect(() => {
    const onFocus = () => {
      const openId = window.sessionStorage.getItem('melano:image-audit:editing')
      if (!openId) return
      window.sessionStorage.removeItem('melano:image-audit:editing')
      refreshProduct(openId)
    }
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [refreshProduct])

  const handleFix = useCallback((productId) => {
    try {
      window.sessionStorage.setItem('melano:image-audit:editing', productId)
    } catch {
      // Best-effort; the cross-tab broadcast is the primary mechanism.
    }
    openEditor(productId)
  }, [openEditor])

  const onBack = useCallback(() => navigate('/admin/inventory'), [navigate])

  return { handleFix, onBack }
}
