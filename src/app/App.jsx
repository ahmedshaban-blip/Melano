import { RouterProvider } from 'react-router-dom'
import { CartProvider } from '../context/CartContext.jsx'
import { AuthBarrierProvider } from '../context/AuthBarrierContext.jsx'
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
