import { useState } from 'react'
import { updateCustomerAddresses } from '../services/shippingAddressService.js'
import { buildUpdatedAddresses } from '../shippingAddressSaveUtils.js'
import { emptyAddressModalForm } from '../shippingAddressUtils.js'

export function useShippingAddressEditor({ user, state }) {
  const { addresses, setAddresses, addressForm, handleSelectAddress, setErrorMessage } = state
  const [addressModalOpen, setAddressModalOpen] = useState(false)
  const [editingAddress, setEditingAddress] = useState(null)
  const [addressModalForm, setAddressModalForm] = useState(emptyAddressModalForm)

  const handleOpenAddAddress = () => {
    setEditingAddress(null)
    setAddressModalForm({
      title: '',
      recipient: user?.user_metadata?.full_name || addressForm.name || '',
      street: '',
      city: 'القاهرة',
      phone: addressForm.phone || '',
      isDefault: addresses.length === 0,
    })
    setAddressModalOpen(true)
  }

  const handleOpenEditAddress = (address, e) => {
    e.stopPropagation()
    setEditingAddress(address)
    setAddressModalForm({
      title: address.title,
      recipient: address.recipient,
      street: address.street,
      city: address.city,
      phone: address.phone,
      isDefault: address.isDefault,
    })
    setAddressModalOpen(true)
  }

  const handleSaveAddress = async (e) => {
    e.preventDefault()
    setErrorMessage('')

    if (!addressModalForm.recipient.trim() || !addressModalForm.street.trim() || !addressModalForm.phone.trim()) {
      setErrorMessage('يرجى ملء جميع الحقول المطلوبة للعنوان.')
      return
    }

    try {
      const { updatedAddresses, savedAddressId } = buildUpdatedAddresses({ addresses, editingAddress, addressModalForm })

      if (user) {
        await updateCustomerAddresses(user.id, JSON.stringify(updatedAddresses))
      }

      setAddresses(updatedAddresses)
      setAddressModalOpen(false)

      const savedAddressObj = updatedAddresses.find((a) => a.id === savedAddressId)
      if (savedAddressObj) {
        handleSelectAddress(savedAddressObj)
      }
    } catch (err) {
      setErrorMessage(err.message || 'تعذر حفظ العنوان.')
    }
  }

  return {
    addressModalOpen,
    setAddressModalOpen,
    editingAddress,
    addressModalForm,
    setAddressModalForm,
    handleOpenAddAddress,
    handleOpenEditAddress,
    handleSaveAddress,
  }
}
