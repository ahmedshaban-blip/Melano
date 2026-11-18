import { useState } from 'react'
import { updateProductDiscount } from '../../../catalog/index.js'

/** Quick discount modal state and its single-product save. */
export function useInventoryQuickDiscount({ loadProducts }) {
  const [quickDiscountProduct, setQuickDiscountProduct] = useState(null)
  const [isSavingQuickDiscount, setIsSavingQuickDiscount] = useState(false)

  const handleSaveQuickDiscount = async (productId, newPrice, originalPrice) => {
    setIsSavingQuickDiscount(true)
    try {
      await updateProductDiscount(productId, newPrice, originalPrice)
      await loadProducts()
      setQuickDiscountProduct(null)
    } catch (err) {
      alert(err.message || 'حدث خطأ أثناء حفظ الخصم.')
    } finally {
      setIsSavingQuickDiscount(false)
    }
  }

  return {
    quickDiscountProduct,
    setQuickDiscountProduct,
    isSavingQuickDiscount,
    handleSaveQuickDiscount,
  }
}
