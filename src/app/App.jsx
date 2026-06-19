import { RouterProvider } from 'react-router-dom'
import { CartProvider } from '../context/CartContext.jsx'
import { router } from './routes.jsx'

function App() {
  return (
    <CartProvider>
      <RouterProvider router={router} />
    </CartProvider>
  )
}

export default App
