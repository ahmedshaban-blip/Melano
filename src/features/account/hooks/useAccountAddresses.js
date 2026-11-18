import { parseUserAddresses } from '../services/accountAddressUtils.js'
import { useAccountAddressDeleteAction } from './useAccountAddressDeleteAction.js'
import { useAccountAddressFormActions } from './useAccountAddressFormActions.js'
import { useAccountAddressesState } from './useAccountAddressesState.js'

/**
 * Owns the shipping-address book for the account page. Addresses live in the
 * profile's `address` column as a JSON string, so every mutation round-trips
 * through `updateCustomerProfile` and re-derives the list from the new profile.
 *
 * `setProfile` and `setErrorMessage` are passed in because the profile row and
 * the single page-level error slot are shared with the profile flows.
 */
export function useAccountAddresses({ user, profile, setProfile, setErrorMessage }) {
    const state = useAccountAddressesState()
    const userAddresses = parseUserAddresses(profile)

    const formActions = useAccountAddressFormActions({
        user,
        profile,
        setProfile,
        setErrorMessage,
        userAddresses,
        editingAddress: state.editingAddress,
        setEditingAddress: state.setEditingAddress,
        addressForm: state.addressForm,
        setAddressForm: state.setAddressForm,
        setAddressModalOpen: state.setAddressModalOpen,
    })

    const deleteAction = useAccountAddressDeleteAction({
        user,
        profile,
        setProfile,
        setErrorMessage,
        userAddresses,
        addressToDeleteId: state.addressToDeleteId,
        setAddressToDeleteId: state.setAddressToDeleteId,
    })

    return {
        userAddresses,
        addressModalOpen: state.addressModalOpen,
        editingAddress: state.editingAddress,
        addressForm: state.addressForm,
        setAddressForm: state.setAddressForm,
        setAddressModalOpen: state.setAddressModalOpen,
        addressToDeleteId: state.addressToDeleteId,
        setAddressToDeleteId: state.setAddressToDeleteId,
        ...formActions,
        ...deleteAction,
    }
}
