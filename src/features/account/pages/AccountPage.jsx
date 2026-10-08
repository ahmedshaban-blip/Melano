import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { EmptyState } from '../../../shared/ui/EmptyState.jsx'
import { MelanoLoader } from '../../../shared/ui/MelanoLoader.jsx'
import { useAuthSession } from '../../auth/index.js'
import { useCart } from '../../cart/index.js'
import { OrderTrackerModal } from '../../orders/index.js'
import { signOut } from '../../auth/index.js'
import { AccountAddressesSection } from '../components/AccountAddressesSection.jsx'
import { AccountOrdersSection } from '../components/AccountOrdersSection.jsx'
import { AccountOverview } from '../components/AccountOverview.jsx'
import { AccountSidebar } from '../components/AccountSidebar.jsx'
import { AddressModal } from '../components/AddressModal.jsx'
import { DeleteAddressModal } from '../components/DeleteAddressModal.jsx'
import {
  getOrCreateCustomerProfile,
  updateCustomerProfile,
  customerFromRow,
} from '../services/customerService.js'


const generateAddressId = () => `address-${Date.now()}`

export default function AccountPage() {
  useSeo({
    title: 'حسابي الشخصي',
    noindex: true,
  })
  const { isLoadingSession, user } = useAuthSession()
  const { addItem } = useCart()
  const navigate = useNavigate()
  const location = useLocation()
  const [activeSection, setActiveSection] = useState('all') // 'all', 'orders', 'addresses'
  const [isEditing, setIsEditing] = useState(false)
  const [profile, setProfile] = useState(null)
  const [orders, setOrders] = useState([])
  const [isLoadingProfile, setIsLoadingProfile] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
  })

  // Address Management States
  const [addressModalOpen, setAddressModalOpen] = useState(false)
  const [editingAddress, setEditingAddress] = useState(null)
  const [addressForm, setAddressForm] = useState({
    title: '',
    recipient: '',
    street: '',
    city: 'القاهرة',
    phone: '',
    isDefault: false
  })
  const [addressToDeleteId, setAddressToDeleteId] = useState(null)

  const handleReorderOrder = async (orderToReorder) => {
    if (!orderToReorder?.order_items?.length) return
    let addedCount = 0
    for (const item of orderToReorder.order_items) {
      const pId = item.product_id || item.productId
      if (pId) {
        try {
          await addItem({ id: pId }, item.quantity || 1)
          addedCount++
        } catch (err) {
          console.error('Failed to add item to cart during re-order:', err)
        }
      }
    }
    if (addedCount > 0) {
      setSelectedOrder(null)
      navigate('/cart')
    }
  }

  // Prepare addresses list using database address if available
  let userAddresses = []
  if (profile && profile.address && profile.address !== '-') {
    const rawAddress = profile.address.trim()
    if (rawAddress.startsWith('[')) {
      try {
        userAddresses = JSON.parse(rawAddress)
      } catch (err) {
        console.error('Failed to parse addresses JSON:', err)
      }
    } else {
      userAddresses = [
        {
          id: 'default',
          title: 'عنوان الشحن الافتراضي',
          recipient: profile.name || '',
          street: profile.address,
          city: 'مصر',
          phone: profile.phone || '',
          isDefault: true
        }
      ]
    }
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
          setEditForm({
            name: formatted.name,
            email: formatted.email,
            phone: formatted.phone,
          })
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
  }, [isLoadingSession, user])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setEditForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setErrorMessage('')
    try {
      const updated = await updateCustomerProfile(user.id, editForm)
      const formatted = customerFromRow(updated)
      setProfile(formatted)
      setIsEditing(false)
    } catch (err) {
      setErrorMessage(err.message || 'تعذر تحديث بيانات الحساب.')
    }
  }

  const handleCancel = () => {
    if (profile) {
      setEditForm({
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
      })
    }
    setIsEditing(false)
  }

  // Address Handlers
  const handleOpenAddAddress = () => {
    setEditingAddress(null)
    setAddressForm({
      title: '',
      recipient: profile?.name || '',
      street: '',
      city: 'القاهرة',
      phone: profile?.phone || '',
      isDefault: userAddresses.length === 0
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
      isDefault: address.isDefault
    })
    setAddressModalOpen(true)
  }

  const handleSaveAddress = async (e) => {
    e.preventDefault()
    setErrorMessage('')

    if (!addressForm.recipient.trim() || !addressForm.street.trim() || !addressForm.phone.trim()) {
      setErrorMessage('يرجى ملء جميع الحقول المطلوبة للعنوان.')
      return
    }

    try {
      let updatedAddresses = [...userAddresses]

      if (editingAddress) {
        updatedAddresses = updatedAddresses.map(addr => {
          if (addr.id === editingAddress.id) {
            return {
              ...addr,
              title: addressForm.title.trim() || 'عنوان شحن',
              recipient: addressForm.recipient.trim(),
              street: addressForm.street.trim(),
              city: addressForm.city.trim(),
              phone: addressForm.phone.trim(),
              isDefault: addressForm.isDefault
            }
          }
          return addressForm.isDefault ? { ...addr, isDefault: false } : addr
        })
      } else {
        const newAddress = {
          id: generateAddressId(),
          title: addressForm.title.trim() || 'عنوان شحن',
          recipient: addressForm.recipient.trim(),
          street: addressForm.street.trim(),
          city: addressForm.city.trim(),
          phone: addressForm.phone.trim(),
          isDefault: addressForm.isDefault
        }

        if (newAddress.isDefault) {
          updatedAddresses = updatedAddresses.map(addr => ({ ...addr, isDefault: false }))
        }
        updatedAddresses.push(newAddress)
      }

      if (updatedAddresses.length === 1) {
        updatedAddresses[0].isDefault = true
      }

      const updated = await updateCustomerProfile(user.id, {
        name: profile.name,
        phone: profile.phone,
        address: JSON.stringify(updatedAddresses)
      })

      const formatted = customerFromRow(updated)
      setProfile(formatted)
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
      let updatedAddresses = userAddresses.filter(addr => addr.id !== addressToDeleteId)

      if (updatedAddresses.length > 0 && !updatedAddresses.some(addr => addr.isDefault)) {
        updatedAddresses[0].isDefault = true
      }

      const updated = await updateCustomerProfile(user.id, {
        name: profile.name,
        phone: profile.phone,
        address: updatedAddresses.length > 0 ? JSON.stringify(updatedAddresses) : '-'
      })

      const formatted = customerFromRow(updated)
      setProfile(formatted)
      setAddressToDeleteId(null)
    } catch (err) {
      setErrorMessage(err.message || 'تعذر حذف العنوان.')
    }
  }


  if (isLoadingSession || isLoadingProfile) {
    return (
      <>
        <section className="account-page app-container">
          <MelanoLoader message="جاري تحميل بيانات الحساب..." minHeight="60vh" />
        </section>
      </>
    )
  }

  if (!user || !profile) {
    const returnToTarget = `${location.pathname}${location.search}`
    const loginCtaLink = `/login?returnTo=${encodeURIComponent(returnToTarget)}`

    return (
      <>
        <section className="account-page app-container" style={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
          <EmptyState
            icon="👤"
            title="تسجيل الدخول مطلوب"
            description="يرجى تسجيل الدخول أولاً للوصول إلى حسابك."
            ctaText="تسجيل الدخول"
            ctaLink={loginCtaLink}
          />
        </section>
      </>
    )
  }


  return (
    <>
      <section className="account-page app-container">
        {errorMessage ? (
          <p className="collection-status-message text-on-surface-variant font-body-md" style={{ marginBottom: 'var(--space-4)', color: 'red' }}>{errorMessage}</p>
        ) : null}
        <div className="account-layout">
          <AccountSidebar
            activeSection={activeSection}
            onLogout={handleLogout}
            onSectionChange={setActiveSection}
            profile={profile}
          />

          <div className="account-content">
            {activeSection === 'all' && (
              <AccountOverview
                editForm={editForm}
                isEditing={isEditing}
                onCancel={handleCancel}
                onEdit={() => setIsEditing(true)}
                onInputChange={handleInputChange}
                onSave={handleSave}
                profile={profile}
              />
            )}

            {(activeSection === 'all' || activeSection === 'orders') && (
              <AccountOrdersSection
                activeSection={activeSection}
                onSectionChange={setActiveSection}
                onSelectOrder={setSelectedOrder}
                orders={orders}
              />
            )}

            {(activeSection === 'all' || activeSection === 'addresses') && (
              <AccountAddressesSection
                addresses={userAddresses}
                onAddAddress={handleOpenAddAddress}
                onDeleteAddress={handleDeleteAddress}
                onEditAddress={handleOpenEditAddress}
              />
            )}
          </div>
        </div>
      </section>
      {selectedOrder && (
        <OrderTrackerModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onReorder={handleReorderOrder}
        />
      )}
      {addressModalOpen && (
        <AddressModal
          addressForm={addressForm}
          editingAddress={editingAddress}
          onChangeAddressForm={setAddressForm}
          onClose={() => setAddressModalOpen(false)}
          onSave={handleSaveAddress}
        />
      )}
      {addressToDeleteId && (
        <DeleteAddressModal
          onCancel={() => setAddressToDeleteId(null)}
          onConfirm={handleConfirmDeleteAddress}
        />
      )}
    </>
  )
}
