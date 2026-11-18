import { useState } from 'react'
import { applyBulkDiscount, clearBulkDiscounts } from '../../../catalog/index.js'
import { buildClearBulkDiscountsConfirm, getProductIds } from './inventoryDataTransforms.js'

/** Bulk discount apply/clear over the currently sorted (filtered) products. */
export function useInventoryBulkDiscounts({ sortedProducts, loadProducts, setConfirmModal, closeConfirmModal }) {
  const [isBulkDiscountOpen, setIsBulkDiscountOpen] = useState(false)
  const [isApplyingDiscount, setIsApplyingDiscount] = useState(false)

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

  return {
    isBulkDiscountOpen,
    setIsBulkDiscountOpen,
    isApplyingDiscount,
    handleApplyBulkDiscount,
    handleClearBulkDiscounts,
  }
}
