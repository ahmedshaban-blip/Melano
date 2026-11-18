import { useEffect, useState } from 'react'
import { productRow, productCardFromRow } from '../../catalog/index.js'

export function useQuickBuyProduct(quickBuyId, setErrorMessage) {
  const [isLoadingProduct, setIsLoadingProduct] = useState(!!quickBuyId)
  const [quickBuyProduct, setQuickBuyProduct] = useState(null)

  useEffect(() => {
    if (quickBuyId) {
      productRow(quickBuyId)
        .then((data) => {
          if (data) {
            setQuickBuyProduct(productCardFromRow(data))
          }
        })
        .catch((err) => {
          console.error('Failed to load product for quick buy:', err)
          setErrorMessage('تعذر تحميل بيانات المنتج المحدد.')
        })
        .finally(() => {
          setIsLoadingProduct(false)
        })
    }
  }, [quickBuyId, setErrorMessage])

  return { isLoadingProduct, quickBuyProduct }
}
