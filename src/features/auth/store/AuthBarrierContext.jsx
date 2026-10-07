import { createContext, useContext, useEffect, useState, useRef } from 'react'
import { useAuthSession } from '../hooks/useAuthSession.js'
import { useCart } from '../../cart/index.js'
import { productRow, productCardFromRow } from '../../catalog/index.js'
import { addWishlistItem } from '../../wishlist/index.js'
import { navigateWithRouter } from '../../../shared/utils/routerNavigation.js'

const AuthBarrierContext = createContext(null)

export function AuthBarrierProvider({ children }) {
    const { isLoadingSession, user } = useAuthSession()
    const { addItem } = useCart()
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
                if (type === 'ADD_TO_CART') {
                    const row = await productRow(productId)
                    if (row) {
                        const product = productCardFromRow(row)
                        await addItem(product)
                        navigateWithRouter('/cart')
                    }
                } else if (type === 'ADD_TO_WISHLIST') {
                    await addWishlistItem({ productId, userId: user.id })
                    navigateWithRouter('/wishlist')
                } else if (type === 'QUICK_BUY') {
                    navigateWithRouter(`/checkout/payment?quick_buy=${productId}`)
                }
            } catch (err) {
                console.error('Failed to resume action:', err)
            } finally {
                isProcessingRef.current = false
            }
        }

        resumeAction()
    }, [isLoadingSession, user, addItem])

    const handleAction = (type, product, onAuthenticatedCallback) => {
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
    }

    const value = {
        handleAction,
        showLoginModal,
        setShowLoginModal,
    }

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
                            navigateWithRouter('/login')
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
