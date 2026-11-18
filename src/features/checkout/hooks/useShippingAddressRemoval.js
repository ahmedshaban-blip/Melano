import { useState } from 'react'
import { updateCustomerAddresses } from '../services/shippingAddressService.js'
import { addressesAfterRemoval } from '../shippingAddressSaveUtils.js'

export function useShippingAddressRemoval({ user, state }) {
  const { addresses, setAddresses, selectedAddressId, handleSelectAddress, clearSelectedAddress, setErrorMessage } = state
  const [addressToDeleteId, setAddressToDeleteId] = useState(null)

  const handleDeleteAddress = (addressId, e) => {
    e.stopPropagation()
    setAddressToDeleteId(addressId)
  }

  const handleConfirmDeleteAddress = async () => {
    if (!addressToDeleteId) return
    setErrorMessage('')

    try {
      const updatedAddresses = addressesAfterRemoval(addresses, addressToDeleteId)

      if (user) {
        await updateCustomerAddresses(
          user.id,
          updatedAddresses.length > 0 ? JSON.stringify(updatedAddresses) : '-',
        )
      }

      setAddresses(updatedAddresses)

      if (selectedAddressId === addressToDeleteId) {
        const nextDefault = updatedAddresses.find((a) => a.isDefault) || updatedAddresses[0]
        if (nextDefault) {
          handleSelectAddress(nextDefault)
        } else {
          clearSelectedAddress()
        }
      }
      setAddressToDeleteId(null)
    } catch (err) {
      setErrorMessage(err.message || 'تعذر حذف العنوان.')
    }
  }

  return {
    addressToDeleteId,
    setAddressToDeleteId,
    handleDeleteAddress,
    handleConfirmDeleteAddress,
  }
}
