import { customerFromRow, updateCustomerProfile } from '../services/customerService.js'
import { removeAddress } from '../services/accountAddressUtils.js'

/**
 * Two-step address deletion: opening the confirm dialog, then persisting the
 * remaining addresses (or '-' when the list becomes empty).
 */
export function useAccountAddressDeleteAction({
    user,
    profile,
    setProfile,
    setErrorMessage,
    userAddresses,
    addressToDeleteId,
    setAddressToDeleteId,
}) {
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
        handleDeleteAddress,
        handleConfirmDeleteAddress,
    }
}
