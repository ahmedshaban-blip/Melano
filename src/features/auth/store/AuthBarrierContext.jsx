import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { useAuthSession } from '../hooks/useAuthSession.js'
import { useResumePendingAction } from '../hooks/useResumePendingAction.js'
import { LoginRequiredModal } from '../components/LoginRequiredModal.jsx'

const AuthBarrierContext = createContext(null)

export function AuthBarrierProvider({ children, onResumePendingAction, onLoginRequested }) {
    const { isLoadingSession, user } = useAuthSession()
    const [showLoginModal, setShowLoginModal] = useState(false)

    useResumePendingAction({ isLoadingSession, user, onResumePendingAction })

    // `handleAction` is a dependency of every card's wishlist/cart/quick-buy
    // handler, so its identity must be stable or `memo(ProductCard)` re-renders
    // the whole grid. The context value is memoised for the same reason: an
    // unmemoised object re-renders every consumer on each provider render.
    const handleAction = useCallback((type, product, onAuthenticatedCallback) => {
        if (isLoadingSession) return

        if (user) {
            onAuthenticatedCallback()
            return
        }

        sessionStorage.setItem('melano_pending_action', JSON.stringify({
            type,
            productId: product.id
        }))
        setShowLoginModal(true)
    }, [isLoadingSession, user])

    const value = useMemo(() => ({
        handleAction,
        showLoginModal,
        setShowLoginModal,
    }), [handleAction, showLoginModal])

    return (
        <AuthBarrierContext.Provider value={value}>
            {children}
            {showLoginModal && (
                <LoginRequiredModal
                    onClose={() => setShowLoginModal(false)}
                    onLoginRequested={onLoginRequested}
                />
            )}
        </AuthBarrierContext.Provider>
    )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuthInterception() {
    const context = useContext(AuthBarrierContext)
    if (!context) {
        throw new Error('useAuthInterception must be used within an AuthBarrierProvider')
    }
    return context
}
