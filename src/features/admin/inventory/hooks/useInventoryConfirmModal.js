import { useState } from 'react'
import { createInitialConfirmModalState } from './inventoryDataTransforms.js'

/**
 * Owns the shared confirm-modal state every destructive inventory action routes
 * through, so the confirm copy stays owned by the transform builders and the
 * loading state is rendered inside the modal.
 */
export function useInventoryConfirmModal() {
  const [confirmModal, setConfirmModal] = useState(createInitialConfirmModalState)

  const closeConfirmModal = () => {
    setConfirmModal(prev => ({ ...prev, isOpen: false, isLoading: false }))
  }

  return { confirmModal, setConfirmModal, closeConfirmModal }
}
