import { useState } from 'react'
import { customerFromRow, updateCustomerProfile } from '../services/customerService.js'
import {
  applyAddressForm,
  createEmptyAddressForm,
  isAddressFormValid,
  parseUserAddresses,
  removeAddress,
} from '../services/accountAddressUtils.js'

/**
 * Owns the shipping-address book for the account page. Addresses live in the
 * profile's `address` column as a JSON string, so every mutation round-trips
 * through `updateCustomerProfile` and re-derives the list from the new profile.
 *
 * `setProfile` and `setErrorMessage` are passed in because the profile row and
 * the single page-level error slot are shared with the profile flows.
 */
export function useAccountAddresses({ user, profile, setProfile, setErrorMessage }) {
  const [addressModalOpen, setAddressModalOpen] = useState(false)
  const [editingAddress, setEditingAddress] = useState(null)
  const [addressForm, setAddressForm] = useState(createEmptyAddressForm)
  const [addressToDeleteId, setAddressToDeleteId] = useState(null)

  const userAddresses = parseUserAddresses(profile)

  const persistAddresses = async (updatedAddresses) => {
    const updated = await updateCustomerProfile(user.id, {
      name: profile.name,
      phone: profile.phone,
      address: JSON.stringify(updatedAddresses),
    })
    setProfile(customerFromRow(updated))
  }

  const handleOpenAddAddress = () => {
    setEditingAddress(null)
    setAddressForm({
      title: '',
      recipient: profile?.name || '',
      street: '',
      city: 'القاهرة',
      phone: profile?.phone || '',
      isDefault: userAddresses.length === 0,
    })
    setAddressModalOpen(true)
  }

  const handleOpenEditAddress = (address) => {
    setEditingAddress(address)
    setAddressForm({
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

    if (!isAddressFormValid(addressForm)) {
      setErrorMessage('يرجى ملء جميع الحقول المطلوبة للعنوان.')
      return
    }

    try {
      await persistAddresses(applyAddressForm(userAddresses, addressForm, editingAddress))
      setAddressModalOpen(false)
    } catch (err) {
      setErrorMessage(err.message || 'تعذر حفظ العنوان.')
    }
  }

  const handleDeleteAddress = async (addressId) => {
    setAddressToDeleteId(addressId)
  }

  const handleConfirmDeleteAddress = async () => {
    if (!addressToDeleteId) return
    setErrorMessage('')

    try {
      const remaining = removeAddress(userAddresses, addressToDeleteId)
      const updated = await updateCustomerProfile(user.id, {
        name: profile.name,
        phone: profile.phone,
        address: remaining.length > 0 ? JSON.stringify(remaining) : '-',
      })

      setProfile(customerFromRow(updated))
      setAddressToDeleteId(null)
    } catch (err) {
      setErrorMessage(err.message || 'تعذر حذف العنوان.')
    }
  }

  return {
    userAddresses,
    addressModalOpen,
    editingAddress,
    addressForm,
    setAddressForm,
    setAddressModalOpen,
    addressToDeleteId,
    setAddressToDeleteId,
    handleOpenAddAddress,
    handleOpenEditAddress,
    handleSaveAddress,
    handleDeleteAddress,
    handleConfirmDeleteAddress,
  }
}