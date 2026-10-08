import { useEffect, useState } from 'react'
import { signOut } from '../../auth/index.js'
import {
  customerFromRow,
  getOrCreateCustomerProfile,
  updateCustomerProfile,
} from '../services/customerService.js'

function profileToEditForm(profile) {
  return {
    name: profile.name,
    email: profile.email,
    phone: profile.phone,
  }
}

/**
 * Owns the customer profile lifecycle for the account page: loading it on
 * session ready, the edit-form draft, and the profile-update / logout actions.
 *
 * `setErrorMessage` is passed in rather than owned here because the address
 * flows share one error slot with the profile flows on the page.
 */
export function useAccountProfile({ user, isLoadingSession, setErrorMessage, navigate }) {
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
    profile,
    setProfile,
    orders,
    isLoadingProfile,
    isEditing,
    setIsEditing,
    editForm,
    handleInputChange,
    handleSave,
    handleCancel,
    handleLogout,
  }
}