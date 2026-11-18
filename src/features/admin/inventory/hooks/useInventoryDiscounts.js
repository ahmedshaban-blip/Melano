import { useInventoryConfirmModal } from './useInventoryConfirmModal.js'
import { useInventoryProductDeletion } from './useInventoryProductDeletion.js'
import { useInventoryProductReset } from './useInventoryProductReset.js'
import { useInventoryBulkDiscounts } from './useInventoryBulkDiscounts.js'
import { useInventoryQuickDiscount } from './useInventoryQuickDiscount.js'

/**
 * Owns every inventory mutation: product deletion, per-product and bulk
 * discounts, and the quick-discount modal.
 *
 * Every destructive action routes through the shared `confirmModal` state
 * rather than a `window.confirm`, so the confirm copy stays owned by the
 * transform builders and the loading state is rendered inside the modal.
 */
export function useInventoryDiscounts({ removeProduct, sortedProducts, loadProducts }) {
  const { confirmModal, setConfirmModal, closeConfirmModal } = useInventoryConfirmModal()
  const { deletingProductId, productDeleted } = useInventoryProductDeletion({
    removeProduct,
    setConfirmModal,
    closeConfirmModal,
  })
  const { resettingProductId, handleResetProductDiscount, handleReapplyProductDiscount } = useInventoryProductReset({
    loadProducts,
    setConfirmModal,
    closeConfirmModal,
  })
  const bulk = useInventoryBulkDiscounts({ sortedProducts, loadProducts, setConfirmModal, closeConfirmModal })
  const quick = useInventoryQuickDiscount({ loadProducts })

  return {
    deletingProductId,
    resettingProductId,
    isBulkDiscountOpen: bulk.isBulkDiscountOpen,
    setIsBulkDiscountOpen: bulk.setIsBulkDiscountOpen,
    isApplyingDiscount: bulk.isApplyingDiscount,
    quickDiscountProduct: quick.quickDiscountProduct,
    setQuickDiscountProduct: quick.setQuickDiscountProduct,
    isSavingQuickDiscount: quick.isSavingQuickDiscount,
    confirmModal,
    closeConfirmModal,
    productDeleted,
    handleResetProductDiscount,
    handleReapplyProductDiscount,
    handleApplyBulkDiscount: bulk.handleApplyBulkDiscount,
    handleClearBulkDiscounts: bulk.handleClearBulkDiscounts,
    handleSaveQuickDiscount: quick.handleSaveQuickDiscount,
  }
}
