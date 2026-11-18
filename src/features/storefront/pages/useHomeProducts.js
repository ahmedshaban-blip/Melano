import { useEffect, useState } from 'react'
import { fetchCustomerServicePhone } from '../../cart/index.js'
import {
  fetchActiveProducts,
  readPrimedProducts,
  staleWhileRevalidate,
} from '../services/homePageCache.js'

export function useHomeProducts() {
  /* Seeded from the request main.jsx already started, so when the response is
     cached or fast the grids are correct on the first render instead of arriving
     as a state update mid-entrance (measured: removing that update moved the worst
     frame of the load by 570ms). */
  const [products, setProducts] = useState(() => readPrimedProducts() ?? [])
  const [isLoading, setIsLoading] = useState(true)
  const [homeErrorMessage, setHomeErrorMessage] = useState('')
  const [customerPhone, setCustomerPhone] = useState('01013857887')

  useEffect(() => {
    let isMounted = true

    staleWhileRevalidate({
      key: 'melano:home:customer-service-phone',
      fetcher: fetchCustomerServicePhone,
      onUpdate: (phone) => {
        if (isMounted) setCustomerPhone(phone)
      },
    })
      .catch((err) => console.error('Failed to load phone number:', err))

    staleWhileRevalidate({
      key: 'melano:home:active-products',
      fetcher: fetchActiveProducts,
      onUpdate: (activeProducts) => {
        if (isMounted) setProducts(activeProducts)
      },
    })
      .catch((err) => {
        if (isMounted) setHomeErrorMessage(err.message || 'تعذر تحميل المنتجات.')
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  return { products, isLoading, homeErrorMessage, customerPhone }
}
