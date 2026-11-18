import { useAccountProfileActions } from './useAccountProfileActions.js'
import { useAccountProfileData } from './useAccountProfileData.js'

/**
 * Owns the customer profile lifecycle for the account page: loading it on
 * session ready, the edit-form draft, and the profile-update / logout actions.
 *
 * `setErrorMessage` is passed in rather than owned here because the address
 * flows share one error slot with the profile flows on the page.
 */
export function useAccountProfile({ user, isLoadingSession, setErrorMessage, navigate }) {
    const data = useAccountProfileData({ user, isLoadingSession, setErrorMessage })
    const actions = useAccountProfileActions({
        user,
        profile: data.profile,
        editForm: data.editForm,
        setProfile: data.setProfile,
        setIsEditing: data.setIsEditing,
        setEditForm: data.setEditForm,
        setErrorMessage,
        navigate,
    })

    return {
        profile: data.profile,
        setProfile: data.setProfile,
        orders: data.orders,
        isLoadingProfile: data.isLoadingProfile,
        isEditing: data.isEditing,
        setIsEditing: data.setIsEditing,
        editForm: data.editForm,
        ...actions,
    }
}
