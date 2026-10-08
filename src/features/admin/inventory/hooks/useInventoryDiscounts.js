import { useState } from 'react'
import {
  applyBulkDiscount,
  clearBulkDiscounts,
  deleteProduct,
  reapplyProductDiscount,
  resetProductDiscount,
  updateProductDiscount,
} from '../../../catalog/index.js'
import {
  buildClearBulkDiscountsConfirm,
  buildDeleteProductConfirm,
  buildReapplyDiscountConfirm,
  buildResetDiscountConfirm,
  createInitialConfirmModalState,
  getOriginalPriceDisplay,
  getPreviousDiscountPriceDisplay,
  getProductIds,
} from './inventoryDataTransforms.js'

/**
 * Owns every inventory mutation: product deletion, per-product and bulk
 * discounts, and the quick-discount modal.
 *
 * Every destructive action routes through the shared `confirmModal` state
 * rather than a `window.confirm`, so the confirm copy stays owned by the
 * transform builders and the loading state is rendered inside the modal.
 */
export function useInventoryDiscounts({ setProducts, sortedProducts, loadProducts }) {
  const [deletingProductId, setDeletingProductId] = useState(null)
  const [resettingProductId, setResettingProductId] = useState(null)

  const [isBulkDiscountOpen, setIsBulkDiscountOpen] = useState(false)
  const [isApplyingDiscount, setIsApplyingDiscount] = useState(false)

  const [quickDiscountProduct, setQuickDiscountProduct] = useState(null)
  const [isSavingQuickDiscount, setIsSavingQuickDiscount] = useState(false)

  const [confirmModal, setConfirmModal] = useState(createInitialConfirmModalState)

  const closeConfirmModal = () => {
    setConfirmModal(prev => ({ ...prev, isOpen: false, isLoading: false }))
  }

  const productDeleted = (id, name) => {
    setConfirmModal({
      isOpen: true,
      ...buildDeleteProductConfirm({ name }),
      isLoading: false,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }))
        setDeletingProductId(id)
        try {
          await deleteProduct(id)
          setProducts(prev => prev.filter(p => p.id !== id))
        } catch (err) {
          alert(err.message || 'تعذر حذف المنتج.')
        } finally {
          setDeletingProductId(null)
          closeConfirmModal()
        }
      }
    })
  }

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

  const handleApplyBulkDiscount = async (percentage) => {
    const targetIds = getProductIds(sortedProducts)
    if (targetIds.length === 0) {
      alert('لا توجد منتجات مطابقة لتطبيق الخصم عليها.')
      return
    }

    setIsApplyingDiscount(true)
    try {
      await applyBulkDiscount(targetIds, percentage)
      await loadProducts()
      setIsBulkDiscountOpen(false)
    } catch (err) {
      alert(err.message || 'حدث خطأ أثناء تطبيق التخفيض الموحد.')
    } finally {
      setIsApplyingDiscount(false)
    }
  }

  const handleClearBulkDiscounts = () => {
    const targetIds = getProductIds(sortedProducts)
    if (targetIds.length === 0) {
      alert('لا توجد منتجات مطابقة لإلغاء الخصومات عنها.')
      return
    }

    setConfirmModal({
      isOpen: true,
      ...buildClearBulkDiscountsConfirm({ targetCount: targetIds.length }),
      isLoading: false,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }))
        setIsApplyingDiscount(true)
        try {
          await clearBulkDiscounts(targetIds)
          await loadProducts()
          setIsBulkDiscountOpen(false)
        } catch (err) {
          alert(err.message || 'حدث خطأ أثناء إلغاء الخصومات.')
        } finally {
          setIsApplyingDiscount(false)
          closeConfirmModal()
        }
      }
    })
  }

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
    deletingProductId,
    resettingProductId,
    isBulkDiscountOpen,
    setIsBulkDiscountOpen,
    isApplyingDiscount,
    quickDiscountProduct,
    setQuickDiscountProduct,
    isSavingQuickDiscount,
    confirmModal,
    closeConfirmModal,
    productDeleted,
    handleResetProductDiscount,
    handleReapplyProductDiscount,
    handleApplyBulkDiscount,
    handleClearBulkDiscounts,
    handleSaveQuickDiscount,
  }
}