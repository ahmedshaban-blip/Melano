import { signOut } from '../../auth/index.js'
import { customerFromRow, updateCustomerProfile } from '../services/customerService.js'
import { profileToEditForm } from './accountProfileEditForm.js'

/**
 * Profile edit-form draft and the profile-update / logout actions for the
 * account page.
 */
export function useAccountProfileActions({
    user,
    profile,
    editForm,
    setProfile,
    setIsEditing,
    setEditForm,
    setErrorMessage,
    navigate,
}) {
    const handleInputChange = (e) => {
        const { name, value } = e.target
        setEditForm((prev) => ({ ...prev, [name]: value }))
    }

    const handleSave = async (e) => {
        e.preventDefault()
        setErrorMessage('')
        try {
            const updated = await updateCustomerProfile(user.id, editForm)
            setProfile(customerFromRow(updated))
            setIsEditing(false)
        } catch (err) {
            setErrorMessage(err.message || 'تعذر تحديث بيانات الحساب.')
        }
    }

    const handleCancel = () => {
        if (profile) {
            setEditForm(profileToEditForm(profile))
        }
        setIsEditing(false)
    }

    const handleLogout = async () => {
        setErrorMessage('')
        try {
            const { error } = await signOut()
            if (error) throw error
            navigate('/login')
        } catch (err) {
            setErrorMessage(err.message || 'تعذر تسجيل الخروج.')
        }
    }

    return {
        handleInputChange,
        handleSave,
        handleCancel,
        handleLogout,
    }
}
