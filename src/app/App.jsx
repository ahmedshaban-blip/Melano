import { RouterProvider } from 'react-router-dom'
import { CartProvider } from '../features/cart/index.js'
import { AuthActionProvider } from './providers/AuthActionProvider.jsx'
import { router } from './routes.jsx'

function App() {
  return (
    <CartProvider>
      <AuthActionProvider>
        <RouterProvider router={router} />
      </AuthActionProvider>
    </CartProvider>
  )
}

export default App
