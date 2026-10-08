import { useState } from 'react'
import ProductDetailsPage from '../../../features/catalog/pages/ProductDetailsPage.jsx'
import { useProductCommerceActions } from '../../hooks/useProductCommerceActions.js'

export default function ProductDetailsRoute() {
  const [statusMessage, setStatusMessage] = useState('')
  const commerce = useProductCommerceActions({
    statusMessageChanged: (message) => {
      setStatusMessage(message)
    },
  })

  return <ProductDetailsPage commerce={{ ...commerce, statusMessage, clearStatusMessage: () => setStatusMessage('') }} />
}
