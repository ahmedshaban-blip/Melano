import { useState } from 'react'
import { deleteProduct } from '../../../catalog/index.js'
import { buildDeleteProductConfirm } from './inventoryDataTransforms.js'

/** Product deletion, routed through the shared confirm-modal state. */
export function useInventoryProductDeletion({ removeProduct, setConfirmModal, closeConfirmModal }) {
  const [deletingProductId, setDeletingProductId] = useState(null)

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
          removeProduct(id)
        } catch (err) {
          alert(err.message || 'تعذر حذف المنتج.')
        } finally {
          setDeletingProductId(null)
          closeConfirmModal()
        }
      }
    })
  }

  return { deletingProductId, productDeleted }
}
