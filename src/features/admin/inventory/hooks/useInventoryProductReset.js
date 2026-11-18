import { useState } from 'react'
import { reapplyProductDiscount, resetProductDiscount } from '../../../catalog/index.js'
import {
  buildReapplyDiscountConfirm,
  buildResetDiscountConfirm,
  getOriginalPriceDisplay,
  getPreviousDiscountPriceDisplay,
} from './inventoryDataTransforms.js'

/** Per-product discount reset and reapply, both behind the shared confirm modal. */
export function useInventoryProductReset({ loadProducts, setConfirmModal, closeConfirmModal }) {
  const [resettingProductId, setResettingProductId] = useState(null)

  const handleResetProductDiscount = (id, title, originalPrice, originalPriceFormatted, priceRaw) => {
    const displayPrice = getOriginalPriceDisplay(originalPrice, originalPriceFormatted)
    setConfirmModal({
      isOpen: true,
      ...buildResetDiscountConfirm({ title, displayPrice }),
      isLoading: false,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }))
        setResettingProductId(id)
        try {
          await resetProductDiscount(id, originalPrice, priceRaw)
          await loadProducts()
        } catch (err) {
          alert(err.message || 'تعذر إلغاء الخصم عن المنتج.')
        } finally {
          setResettingProductId(null)
          closeConfirmModal()
        }
      }
    })
  }

  const handleReapplyProductDiscount = (id, title, previousDiscountPrice, previousDiscountPriceFormatted, currentPriceFormatted, priceRaw) => {
    const displayPrevPrice = getPreviousDiscountPriceDisplay(previousDiscountPrice, previousDiscountPriceFormatted)
    setConfirmModal({
      isOpen: true,
      ...buildReapplyDiscountConfirm({ title, displayPrevPrice, currentPriceFormatted, priceRaw }),
      isLoading: false,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }))
        setResettingProductId(id)
        try {
          await reapplyProductDiscount(id, previousDiscountPrice, priceRaw)
          await loadProducts()
        } catch (err) {
          alert(err.message || 'تعذر إعادة تطبيق الخصم للمنتج.')
        } finally {
          setResettingProductId(null)
          closeConfirmModal()
        }
      }
    })
  }

  return { resettingProductId, handleResetProductDiscount, handleReapplyProductDiscount }
}
