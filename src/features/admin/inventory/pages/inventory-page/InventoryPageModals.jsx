import { BulkDiscountModal } from '../../components/BulkDiscountModal.jsx'
import { QuickDiscountModal } from '../../components/QuickDiscountModal.jsx'
import { ConfirmModal } from '../../../../../shared/ui/ConfirmModal.jsx'

export function InventoryPageModals({ inventory }) {
  return (
    <>
      <BulkDiscountModal
        isOpen={inventory.isBulkDiscountOpen}
        onClose={() => inventory.setIsBulkDiscountOpen(false)}
        targetCount={inventory.sortedProducts.length}
        onApplyDiscount={inventory.handleApplyBulkDiscount}
        onClearDiscounts={inventory.handleClearBulkDiscounts}
        isProcessing={inventory.isApplyingDiscount}
      />

      <QuickDiscountModal
        isOpen={Boolean(inventory.quickDiscountProduct)}
        onClose={() => inventory.setQuickDiscountProduct(null)}
        product={inventory.quickDiscountProduct}
        onSave={inventory.handleSaveQuickDiscount}
        isSaving={inventory.isSavingQuickDiscount}
      />

      <ConfirmModal
        isOpen={inventory.confirmModal.isOpen}
        onClose={inventory.closeConfirmModal}
        onConfirm={inventory.confirmModal.onConfirm}
        title={inventory.confirmModal.title}
        message={inventory.confirmModal.message}
        confirmText={inventory.confirmModal.confirmText}
        confirmVariant={inventory.confirmModal.confirmVariant}
        icon={inventory.confirmModal.icon}
        isLoading={inventory.confirmModal.isLoading}
      />
    </>
  )
}
