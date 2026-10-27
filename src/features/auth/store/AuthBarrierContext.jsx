import { createContext, useCallback, useContext, useEffect, useMemo, useState, useRef } from 'react'
import { useAuthSession } from '../hooks/useAuthSession.js'

const AuthBarrierContext = createContext(null)

export function AuthBarrierProvider({ children, onResumePendingAction, onLoginRequested }) {
    const { isLoadingSession, user } = useAuthSession()
    const [showLoginModal, setShowLoginModal] = useState(false)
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
                <div className="login-required-window" role="presentation">
                    <div className="login-required-window__backdrop" onClick={() => setShowLoginModal(false)} />
                    <section className="login-required-window__panel" role="dialog" aria-modal="true" aria-labelledby="login-required-title">
                        <button className="login-required-window__close" type="button" aria-label="إغلاق" onClick={() => setShowLoginModal(false)}>
                            ×
                        </button>
                        <span className="login-required-window__icon" aria-hidden="true">♡</span>
                        <h2 id="login-required-title">تسجيل الدخول مطلوب</h2>
                        <p>برجاء تسجيل الدخول لاتمام عمليتك</p>
                        <button className="button button--primary" type="button" onClick={() => {
                            setShowLoginModal(false)
                            onLoginRequested?.()
                        }}>
                            تسجيل الدخول
                        </button>
                    </section>
                </div>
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
