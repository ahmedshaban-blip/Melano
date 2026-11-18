import { useShippingAddressesState } from './hooks/useShippingAddressesState.js'
import { useShippingAddressEditor } from './hooks/useShippingAddressEditor.js'
import { useShippingAddressRemoval } from './hooks/useShippingAddressRemoval.js'

export { generateAddressId } from './shippingAddressUtils.js'

/**
 * Assembles the shipping-address checkout state from focused hooks: the
 * persisted customer address, the add/edit modal, and deletion — while this
 * file stays the stable entry point every importer already resolves as
 * `../useShippingAddresses.js`.
 */
export function useShippingAddresses({ user, isLoadingSession }) {
  const state = useShippingAddressesState({ user, isLoadingSession })
  const editor = useShippingAddressEditor({ user, state })
  const removal = useShippingAddressRemoval({ user, state })

  return {
    addresses: state.addresses,
    setAddresses: state.setAddresses,
    selectedAddressId: state.selectedAddressId,
    addressModalOpen: editor.addressModalOpen,
    setAddressModalOpen: editor.setAddressModalOpen,
    editingAddress: editor.editingAddress,
    addressModalForm: editor.addressModalForm,
    setAddressModalForm: editor.setAddressModalForm,
    addressToDeleteId: removal.addressToDeleteId,
    setAddressToDeleteId: removal.setAddressToDeleteId,
    addressForm: state.addressForm,
    setAddressForm: state.setAddressForm,
    isEditingAddress: state.isEditingAddress,
    setIsEditingAddress: state.setIsEditingAddress,
    errorMessage: state.errorMessage,
    setErrorMessage: state.setErrorMessage,
    handleSelectAddress: state.handleSelectAddress,
    handleOpenAddAddress: editor.handleOpenAddAddress,
    handleOpenEditAddress: editor.handleOpenEditAddress,
    handleSaveAddress: editor.handleSaveAddress,
    handleDeleteAddress: removal.handleDeleteAddress,
    handleConfirmDeleteAddress: removal.handleConfirmDeleteAddress,
  }
}
