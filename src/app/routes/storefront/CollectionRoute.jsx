import { useEffect, useState } from 'react'
import CollectionPage from '../../../features/catalog/pages/CollectionPage.jsx'
import { useProductCommerceActions } from '../../hooks/useProductCommerceActions.js'

export default function CollectionRoute() {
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

  return <CollectionPage commerce={{ ...commerce, wishlistMessage, wishlistToastType }} />
}
