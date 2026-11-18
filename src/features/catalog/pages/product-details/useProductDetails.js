import { useEffect, useState } from 'react'
import { loadProductDetails } from './productDetailsLoader.js'
import { applyQuantityInput, applyQuantityStep } from './productDetailsStepper.js'

export function useProductDetails(productId) {
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [relatedProducts, setRelatedProducts] = useState([])
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [statusMessage, setStatusMessage] = useState('')
  const [stockNoticeKey, setStockNoticeKey] = useState(0)

  useEffect(() => {
    let isMounted = true
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true)
    setError('')
    setActiveImageIndex(0)
    setQuantity(1)
    setStatusMessage('')

    if (productId) {
      loadProductDetails(productId, {
        isMounted: () => isMounted,
        setProduct,
        setLoading,
        setError,
        setRelatedProducts,
      })
    }

    return () => {
      isMounted = false
    }
  }, [productId])

  const handleQuantityChange = (val) =>
    applyQuantityInput(val, { product, setQuantity, setStatusMessage, setStockNoticeKey })

  const adjustQuantity = (amount) =>
    applyQuantityStep(amount, { product, quantity, setQuantity, setStatusMessage, setStockNoticeKey })

  return {
    product,
    loading,
    error,
    relatedProducts,
    activeImageIndex,
    setActiveImageIndex,
    quantity,
    statusMessage,
    setStatusMessage,
    stockNoticeKey,
    handleQuantityChange,
    adjustQuantity,
  }
}
