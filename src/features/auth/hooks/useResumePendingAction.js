import { useEffect, useRef } from 'react'

/**
 * Resumes a pending guest action (wishlist/cart/quick-buy) once the user is
 * authenticated. `isProcessingRef` guarantees the stored action is consumed
 * exactly once even when the effect re-runs.
 */
export function useResumePendingAction({ isLoadingSession, user, onResumePendingAction }) {
    const isProcessingRef = useRef(false)

    useEffect(() => {
        if (isLoadingSession || !user) return

        const pendingStr = sessionStorage.getItem('melano_pending_action')
        if (!pendingStr) return

        if (isProcessingRef.current) return
        isProcessingRef.current = true

        sessionStorage.removeItem('melano_pending_action')

        let type, productId
        try {
            const parsed = JSON.parse(pendingStr)
            type = parsed?.type
            productId = parsed?.productId
        } catch (e) {
            console.error('Failed to parse pending action:', e)
            isProcessingRef.current = false
            return
        }

        if (!type || !productId) {
            isProcessingRef.current = false
            return
        }

        async function resumeAction() {
            try {
                await onResumePendingAction?.({ type, productId, user })
            } catch (err) {
                console.error('Failed to resume action:', err)
            } finally {
                isProcessingRef.current = false
            }
        }

        resumeAction()
    }, [isLoadingSession, user, onResumePendingAction])
}
