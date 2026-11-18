import { createContext, useContext } from 'react'
import { useCartController } from './useCartController.js'

const CartContext = createContext(null)

export function CartProvider({ children }) {
    const value = useCartController()
    return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
    const context = useContext(CartContext)
    if (!context) {
        throw new Error('useCart must be used within a CartProvider')
    }
    return context
}
