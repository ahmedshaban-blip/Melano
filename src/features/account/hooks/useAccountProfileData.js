import { useEffect, useState } from 'react'
import { customerFromRow, getOrCreateCustomerProfile } from '../services/customerService.js'
import { profileToEditForm } from './accountProfileEditForm.js'

/**
 * Owns the profile state for the account page and loads it once the session is
 * ready. `setErrorMessage` is passed in rather than owned here because the
 * address flows share one error slot with the profile flows on the page.
 */
export function useAccountProfileData({ user, isLoadingSession, setErrorMessage }) {
    const [profile, setProfile] = useState(null)
    const [orders, setOrders] = useState([])
    const [isLoadingProfile, setIsLoadingProfile] = useState(true)
    const [isEditing, setIsEditing] = useState(false)
    const [editForm, setEditForm] = useState({ name: '', email: '', phone: '' })

    useEffect(() => {
        let isMounted = true
        if (isLoadingSession) return

        if (!user) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setIsLoadingProfile(false)
            return
        }

        async function loadProfile() {
            try {
                const customerData = await getOrCreateCustomerProfile(user)
                if (isMounted) {
                    const formatted = customerFromRow(customerData)
                    setProfile(formatted)
                    setOrders(customerData.orders || [])
                    setEditForm(profileToEditForm(formatted))
                }
            } catch (err) {
                if (isMounted) {
                    setErrorMessage(err.message || 'تعذر تحميل بيانات الحساب.')
                }
            } finally {
                if (isMounted) {
                    setIsLoadingProfile(false)
                }
            }
        }

        loadProfile()

        return () => {
            isMounted = false
        }
    }, [isLoadingSession, user, setErrorMessage])

    return {
        profile,
        setProfile,
        orders,
        isLoadingProfile,
        isEditing,
        setIsEditing,
        editForm,
        setEditForm,
    }
}
