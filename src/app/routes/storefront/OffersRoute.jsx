import { useEffect, useState } from 'react'
import OffersPage from '../../../features/catalog/pages/OffersPage.jsx'
import { useProductCommerceActions } from '../../hooks/useProductCommerceActions.js'

export default function OffersRoute() {
  const [wishlistMessage, setWishlistMessage] = useState('')
  const [wishlistToastType, setWishlistToastType] = useState('success')
  const commerce = useProductCommerceActions({
    statusMessageChanged: (message, type = 'success') => {
      setWishlistToastType(type)
      setWishlistMessage(message)
    },
  })

  useEffect(() => {
    if (!wishlistMessage) return undefined
    const timer = setTimeout(() => setWishlistMessage(''), 3000)
    return () => clearTimeout(timer)
  }, [wishlistMessage])

  return <OffersPage commerce={{ ...commerce, wishlistMessage, wishlistToastType }} />
}
