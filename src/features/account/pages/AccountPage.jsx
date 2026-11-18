import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useSeo } from '../../../shared/hooks/useSeo.js'
import { useAuthSession } from '../../auth/index.js'
import { useCart } from '../../cart/index.js'
import { useAccountProfile } from '../hooks/useAccountProfile.js'
import { useAccountAddresses } from '../hooks/useAccountAddresses.js'
import { useOrderReorder } from '../hooks/useOrderReorder.js'
import { AccountLoadingState } from '../components/account-page/AccountLoadingState.jsx'
import { AccountAuthRequired } from '../components/account-page/AccountAuthRequired.jsx'
import { AccountShell } from '../components/account-page/AccountShell.jsx'
import { AccountModals } from '../components/account-page/AccountModals.jsx'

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

  const profileState = useAccountProfile({ user, isLoadingSession, setErrorMessage, navigate })
  const addressState = useAccountAddresses({
    user,
    profile: profileState.profile,
    setProfile: profileState.setProfile,
    setErrorMessage,
  })
  const handleReorderOrder = useOrderReorder({ addItem, navigate, setSelectedOrder })

  if (isLoadingSession || profileState.isLoadingProfile) {
    return <AccountLoadingState />
  }

  if (!user || !profileState.profile) {
    const returnToTarget = `${location.pathname}${location.search}`
    return <AccountAuthRequired loginCtaLink={`/login?returnTo=${encodeURIComponent(returnToTarget)}`} />
  }

  return (
    <>
      <AccountShell
        activeSection={activeSection}
        addressState={addressState}
        errorMessage={errorMessage}
        onLogout={profileState.handleLogout}
        onSectionChange={setActiveSection}
        onSelectOrder={setSelectedOrder}
        profileState={profileState}
      />
      <AccountModals
        addressState={addressState}
        onReorder={handleReorderOrder}
        onSelectOrder={setSelectedOrder}
        selectedOrder={selectedOrder}
      />
    </>
  )
}
