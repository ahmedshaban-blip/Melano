import { RouterProvider } from 'react-router-dom'
import { CartProvider } from '../features/cart/index.js'
import { AuthBarrierProvider } from '../features/auth/index.js'
import { router } from './routes.jsx'

function App() {
  return (
    <CartProvider>
      <AuthBarrierProvider>
        <RouterProvider router={router} />
      </AuthBarrierProvider>
    </CartProvider>
  )
}

export default App
