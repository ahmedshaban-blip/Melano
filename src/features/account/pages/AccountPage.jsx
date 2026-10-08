import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { EmptyState } from '../../../shared/ui/EmptyState.jsx'
import { MelanoLoader } from '../../../shared/ui/MelanoLoader.jsx'
import { useAuthSession } from '../../auth/index.js'
import { useCart } from '../../cart/index.js'
import { OrderTrackerModal } from '../../orders/index.js'
import { AccountAddressesSection } from '../components/AccountAddressesSection.jsx'
import { AccountOrdersSection } from '../components/AccountOrdersSection.jsx'
import { AccountOverview } from '../components/AccountOverview.jsx'
import { AccountSidebar } from '../components/AccountSidebar.jsx'
import { AddressModal } from '../components/AddressModal.jsx'
import { DeleteAddressModal } from '../components/DeleteAddressModal.jsx'
import { useAccountProfile } from '../hooks/useAccountProfile.js'
import { useAccountAddresses } from '../hooks/useAccountAddresses.js'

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
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  const {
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
  } = useAccountProfile({ user, isLoadingSession, setErrorMessage, navigate })

  const {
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
  } = useAccountAddresses({ user, profile, setProfile, setErrorMessage })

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