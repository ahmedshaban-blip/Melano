import { customerFromRow, updateCustomerProfile } from '../services/customerService.js'
import { applyAddressForm, isAddressFormValid } from '../services/accountAddressUtils.js'

/**
 * Addresses live in the profile's `address` column as a JSON string, so every
 * mutation round-trips through `updateCustomerProfile` and re-derives the list
 * from the new profile.
 */
export function useAccountAddressFormActions({
    user,
    profile,
    setProfile,
    setErrorMessage,
    userAddresses,
    editingAddress,
    setEditingAddress,
    addressForm,
    setAddressForm,
    setAddressModalOpen,
}) {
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

    return {
        handleOpenAddAddress,
        handleOpenEditAddress,
        handleSaveAddress,
    }
}
