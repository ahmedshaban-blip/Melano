import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { useSeo } from '../../hooks/useSeo.js'
import { EmptyState } from '../../components/common/EmptyState.jsx'
import { MelanoLoader } from '../../components/common/MelanoLoader.jsx'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { useCart } from '../../context/CartContext.jsx'
import { OrderTrackerModal } from '../../components/account/OrderTrackerModal.jsx'
import { supabase } from '../../lib/supabaseClient.js'
import {
  getOrCreateCustomerProfile,
  updateCustomerProfile,
  customerFromRow,
} from '../../services/customerService.js'
import { formatCurrency, productImageUrlFallback, handleProductImageError } from '../../services/productService.js'
import { orderStatusLabels } from '../../services/orderService.js'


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
      const { error } = await supabase.auth.signOut()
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
      <StorefrontLayout>
        <section className="account-page app-container">
          <MelanoLoader message="جاري تحميل بيانات الحساب..." minHeight="60vh" />
        </section>
      </StorefrontLayout>
    )
  }

  if (!user || !profile) {
    const returnToTarget = `${location.pathname}${location.search}`
    const loginCtaLink = `/login?returnTo=${encodeURIComponent(returnToTarget)}`

    return (
      <StorefrontLayout>
        <section className="account-page app-container" style={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
          <EmptyState
            icon="👤"
            title="تسجيل الدخول مطلوب"
            description="يرجى تسجيل الدخول أولاً للوصول إلى حسابك."
            ctaText="تسجيل الدخول"
            ctaLink={loginCtaLink}
          />
        </section>
      </StorefrontLayout>
    )
  }


  return (
    <StorefrontLayout>
      <section className="account-page app-container">
        {errorMessage ? (
          <p className="collection-status-message text-on-surface-variant font-body-md" style={{ marginBottom: 'var(--space-4)', color: 'red' }}>{errorMessage}</p>
        ) : null}
        <div className="account-layout">

          {/* Account Side Navigation */}
          <aside className="account-sidebar">
            <div className="account-sidebar__card">
              <div className="account-profile-header">
                <div className="account-avatar-wrapper">
                  {profile.avatar && profile.avatar.startsWith('http') ? (
                    <img src={profile.avatar} alt="الملف الشخصي" />
                  ) : (
                    <div style={{
                      display: 'grid',
                      placeItems: 'center',
                      width: '100%',
                      height: '100%',
                      background: 'var(--color-primary-container)',
                      color: 'var(--color-on-primary-container)',
                      fontFamily: 'var(--font-heading)',
                      fontSize: 'var(--font-size-headline-sm)',
                      fontWeight: '800',
                      borderRadius: 'var(--radius-full)'
                    }}>
                      {profile.avatar || 'M'}
                    </div>
                  )}
                </div>
                <div>
                  <h2 className="account-profile-name">{profile.name}</h2>
                  <p className="account-profile-tier">{profile.loyaltyTier || 'عضو Privé'}</p>
                </div>
              </div>
              <nav className="account-nav-list">
                <button
                  onClick={() => setActiveSection('all')}
                  className={`account-nav-item ${activeSection === 'all' ? 'account-nav-item--active' : ''}`}
                >
                  <span className="material-symbols-outlined">account_circle</span>
                  <span>حسابي</span>
                </button>
                <button
                  onClick={() => setActiveSection('orders')}
                  className={`account-nav-item ${activeSection === 'orders' ? 'account-nav-item--active' : ''}`}
                >
                  <span className="material-symbols-outlined">receipt_long</span>
                  <span>الطلبات</span>
                </button>
                <Link to="/wishlist" className="account-nav-item">
                  <span className="material-symbols-outlined">favorite</span>
                  <span>قائمة المفضلة</span>
                </Link>
                <button
                  onClick={() => setActiveSection('addresses')}
                  className={`account-nav-item ${activeSection === 'addresses' ? 'account-nav-item--active' : ''}`}
                >
                  <span className="material-symbols-outlined">location_on</span>
                  <span>العناوين</span>
                </button>
                <div className="account-nav-divider"></div>
                <button onClick={handleLogout} className="account-nav-item account-nav-item--logout">
                  <span className="material-symbols-outlined">logout</span>
                  <span>تسجيل الخروج</span>
                </button>
              </nav>
            </div>
          </aside>

          {/* Dashboard Content */}
          <div className="account-content">

            {/* Bento Grid: Personal Info & Loyalty Card */}
            {activeSection === 'all' && (
              <div className="account-bento-grid">

                {/* Personal Info Card */}
                <section className="account-info-card">
                  <div className="account-info-header">
                    <h2>المعلومات الشخصية</h2>
                    {!isEditing && (
                      <button onClick={() => setIsEditing(true)} className="account-edit-btn">
                        <span className="material-symbols-outlined">edit</span>
                        <span>تعديل الملف الشخصي</span>
                      </button>
                    )}
                  </div>

                  {isEditing ? (
                    <form onSubmit={handleSave} className="account-form">
                      <div className="account-form-grid">
                        <div className="account-form-group">
                          <label htmlFor="name">الاسم الكامل</label>
                          <input
                            type="text"
                            id="name"
                            name="name"
                            value={editForm.name}
                            onChange={handleInputChange}
                            required
                          />
                        </div>
                        <div className="account-form-group">
                          <label htmlFor="email">البريد الإلكتروني</label>
                          <input
                            type="email"
                            id="email"
                            name="email"
                            value={editForm.email}
                            disabled
                            style={{ direction: 'ltr', textAlign: 'right', opacity: 0.6 }}
                          />
                        </div>
                        <div className="account-form-group">
                          <label htmlFor="phone">رقم الهاتف</label>
                          <input
                            type="text"
                            id="phone"
                            name="phone"
                            value={editForm.phone}
                            onChange={handleInputChange}
                            required
                            style={{ direction: 'ltr', textAlign: 'right' }}
                          />
                        </div>
                      </div>
                      <div className="account-form-actions">
                        <button type="submit" className="account-btn-primary">
                          حفظ التغييرات
                        </button>
                        <button type="button" onClick={handleCancel} className="account-btn-secondary">
                          إلغاء
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="account-info-display">
                      <div className="account-info-item">
                        <span>الاسم الكامل</span>
                        <p>{profile.name}</p>
                      </div>
                      <div className="account-info-item">
                        <span>البريد الإلكتروني</span>
                        <p style={{ direction: 'ltr', textAlign: 'right' }}>{profile.email}</p>
                      </div>
                      <div className="account-info-item">
                        <span>رقم الهاتف</span>
                        <p style={{ direction: 'ltr', textAlign: 'right' }}>{profile.phone}</p>
                      </div>
                      <div className="account-info-item">
                        <span>تاريخ الانضمام</span>
                        <p>{profile.joined}</p>
                      </div>
                    </div>
                  )}
                </section>

                {/* Loyalty Card */}
                <section className="account-loyalty-card">
                  <div className="loyalty-card-glow"></div>
                  <div className="loyalty-card-content">
                    <div className="loyalty-header">
                      <h3>MELANO PRIVÉ</h3>
                      <p>{profile.loyaltyTier || 'عضو Privé'}</p>
                    </div>
                    <div className="loyalty-stats">
                      <div className="loyalty-points">
                        <p className="points-number">{profile.orders}</p>
                        <p className="points-label">إجمالي الطلبات</p>
                      </div>
                      <div className="loyalty-points">
                        <p className="points-number">{formatCurrency(profile.spentRaw)}</p>
                        <p className="points-label">إجمالي المشتريات</p>
                      </div>
                    </div>
                  </div>
                  <div className="loyalty-decor-icon">
                    <span className="material-symbols-outlined">auto_awesome</span>
                  </div>
                </section>
              </div>
            )}

            {/* Recent Orders Section */}
            {(activeSection === 'all' || activeSection === 'orders') && (
              <section className="account-orders-section">
                <div className="orders-header">
                  <h2>الطلبات الأخيرة</h2>
                  {activeSection === 'all' && (
                    <button onClick={() => setActiveSection('orders')} className="orders-view-all">
                      عرض كافة الطلبات
                    </button>
                  )}
                </div>
                <div className="orders-table-wrapper">
                  <table className="orders-table">
                    <thead>
                      <tr>
                        <th>رقم الطلب</th>
                        <th>التاريخ</th>
                        <th>الحالة</th>
                        <th className="text-left">الإجمالي</th>
                        <th className="text-center">الإجراء</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.length === 0 ? (
                        <tr>
                          <td colSpan="5" style={{ textAlign: 'center', padding: 'var(--space-4)', color: 'var(--color-on-surface-variant)' }}>
                            لا توجد طلبات سابقة حالياً.
                          </td>
                        </tr>
                      ) : (
                        orders.map((order) => (
                          <tr key={order.id}>
                            <td className="order-id">#{order.order_number || order.id.slice(0, 8)}</td>
                            <td className="order-date">{new Date(order.placed_at || order.created_at).toLocaleDateString('ar-EG')}</td>
                            <td>
                              <span
                                className={`order-status-badge ${order.status === 'delivered' || order.status === 'completed' || order.status === 'تم التوصيل'
                                  ? 'order-status-badge--success'
                                  : order.status === 'cancelled' || order.status === 'ملغي'
                                    ? 'order-status-badge--danger'
                                    : 'order-status-badge--pending'
                                  }`}
                              >
                                {orderStatusLabels[order.status] || order.status}
                              </span>
                            </td>
                            <td className="order-total text-left">{formatCurrency(Number(order.total_amount))}</td>
                            <td className="text-center">
                              <button className="order-action-btn" onClick={() => setSelectedOrder(order)}>التفاصيل</button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Addresses Section */}
            {(activeSection === 'all' || activeSection === 'addresses') && (
              <section className="account-addresses-section">
                <div className="addresses-grid">

                  {/* Add New Address Card */}
                  <div className="address-card address-card--add-new" onClick={handleOpenAddAddress} style={{ cursor: 'pointer' }}>
                    <span className="material-symbols-outlined">add_location_alt</span>
                    <p>إضافة عنوان جديد</p>
                  </div>

                  {/* Render saved addresses */}
                  {userAddresses.map((address) => (
                    <div key={address.id} className="address-card">
                      <div className="address-card-header">
                        <div>
                          {address.isDefault && <span className="address-default-badge">افتراضي</span>}
                          <h3>{address.title}</h3>
                        </div>
                        <div className="address-card-actions" style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => handleOpenEditAddress(address)}
                            style={{
                              background: 'transparent',
                              border: '0',
                              color: 'var(--color-primary)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              padding: '0.25rem'
                            }}
                            title="تعديل"
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteAddress(address.id)}
                            style={{
                              background: 'transparent',
                              border: '0',
                              color: 'var(--color-error)',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              padding: '0.25rem'
                            }}
                            title="حذف"
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>delete</span>
                          </button>
                        </div>
                      </div>
                      <div className="address-card-body">
                        <p className="recipient-name">{address.recipient}</p>
                        <p>{address.street}</p>
                        <p>{address.city}</p>
                        <p className="phone-number" style={{ direction: 'ltr', textAlign: 'right' }}>
                          {address.phone}
                        </p>
                      </div>
                      <div className="address-card-hover-overlay"></div>
                    </div>
                  ))}

                </div>
              </section>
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
        <div className="order-details-modal" role="dialog" aria-modal="true" aria-labelledby="address-modal-title">
          <div className="order-details-modal__backdrop" onClick={() => setAddressModalOpen(false)} />
          <section className="order-details-modal__panel" style={{ maxWidth: '500px' }}>
            <header className="order-details-modal__header">
              <h2 id="address-modal-title">{editingAddress ? 'تعديل العنوان' : 'إضافة عنوان جديد'}</h2>
              <button className="order-details-modal__close" type="button" aria-label="إغلاق" onClick={() => setAddressModalOpen(false)}>×</button>
            </header>

            <form onSubmit={handleSaveAddress} className="order-details-modal__body" dir="rtl" style={{ display: 'grid', gap: 'var(--space-3)' }}>
              <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
                <label htmlFor="addr-title" style={{ fontWeight: '600' }}>اسم العنوان (مثلاً: المنزل، العمل)</label>
                <input
                  type="text"
                  id="addr-title"
                  value={addressForm.title}
                  onChange={(e) => setAddressForm({ ...addressForm, title: e.target.value })}
                  placeholder="مثال: المنزل"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid var(--color-outline-variant)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-surface)'
                  }}
                />
              </div>

              <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
                <label htmlFor="addr-recipient" style={{ fontWeight: '600' }}>اسم المستلم *</label>
                <input
                  type="text"
                  id="addr-recipient"
                  value={addressForm.recipient}
                  onChange={(e) => setAddressForm({ ...addressForm, recipient: e.target.value })}
                  required
                  placeholder="الاسم الكامل للمستلم"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid var(--color-outline-variant)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-surface)'
                  }}
                />
              </div>

              <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
                <label htmlFor="addr-phone" style={{ fontWeight: '600' }}>رقم الهاتف *</label>
                <input
                  type="text"
                  id="addr-phone"
                  value={addressForm.phone}
                  onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                  required
                  dir="ltr"
                  placeholder="مثال: 01012345678"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid var(--color-outline-variant)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-surface)',
                    textAlign: 'right'
                  }}
                />
              </div>

              <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
                <label htmlFor="addr-street" style={{ fontWeight: '600' }}>العنوان بالتفصيل *</label>
                <input
                  type="text"
                  id="addr-street"
                  value={addressForm.street}
                  onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                  required
                  placeholder="اسم الشارع، رقم المبنى، رقم الشقة"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid var(--color-outline-variant)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-surface)'
                  }}
                />
              </div>

              <div className="account-form-group" style={{ display: 'grid', gap: '4px' }}>
                <label htmlFor="addr-city" style={{ fontWeight: '600' }}>المحافظة / المدينة *</label>
                <input
                  type="text"
                  id="addr-city"
                  value={addressForm.city}
                  onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                  required
                  placeholder="مثال: القاهرة"
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid var(--color-outline-variant)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-surface)'
                  }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 'var(--space-1)' }}>
                <input
                  type="checkbox"
                  id="addr-default"
                  checked={addressForm.isDefault}
                  onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                  disabled={editingAddress?.isDefault}
                  style={{ width: '1.25rem', height: '1.25rem', accentColor: 'var(--color-primary)' }}
                />
                <label htmlFor="addr-default" style={{ userSelect: 'none', cursor: 'pointer' }}>تعيين كعنوان شحن افتراضي</label>
              </div>

              <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-3)' }}>
                <button type="submit" className="button button--primary" style={{ flex: 1, minHeight: '48px' }}>
                  حفظ العنوان
                </button>
                <button type="button" className="button button--outline" onClick={() => setAddressModalOpen(false)} style={{ flex: 1, minHeight: '48px', border: '1px solid var(--color-outline)', background: 'transparent', color: 'var(--color-on-surface)' }}>
                  إلغاء
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
      {addressToDeleteId && (
        <div className="order-details-modal" role="dialog" aria-modal="true" aria-labelledby="delete-confirm-title">
          <div className="order-details-modal__backdrop" onClick={() => setAddressToDeleteId(null)} />
          <section className="order-details-modal__panel" style={{ maxWidth: '400px', padding: '2rem', textAlign: 'center', borderRadius: 'var(--radius-xl)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '3.5rem', color: '#ba1a1a', marginBottom: '1rem' }}>delete_forever</span>
            <h2 id="delete-confirm-title" style={{ fontSize: 'var(--font-size-headline-sm)', marginBottom: '0.75rem', fontFamily: 'var(--font-heading)' }}>حذف العنوان</h2>
            <p style={{ color: 'var(--color-on-surface-variant)', fontSize: 'var(--font-size-body-md)', marginBottom: '2rem', lineHeight: 1.6 }}>
              هل أنتِ متأكدة من رغبتكِ في حذف هذا العنوان؟ لا يمكن التراجع عن هذا الإجراء بعد إتمامه.
            </p>
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <button
                onClick={handleConfirmDeleteAddress}
                className="button button--primary"
                style={{ flex: 1, minHeight: '48px', background: '#ba1a1a', borderColor: '#ba1a1a', color: '#ffffff' }}
              >
                نعم، احذف
              </button>
              <button
                onClick={() => setAddressToDeleteId(null)}
                className="button button--outline"
                style={{ flex: 1, minHeight: '48px', border: '1px solid var(--color-outline)', background: 'transparent', color: 'var(--color-on-surface)' }}
              >
                إلغاء
              </button>
            </div>
          </section>
        </div>
      )}
    </StorefrontLayout>
  )
}

function OrderDetailsModal({ order, onClose }) {
  const statusLabel = orderStatusLabels[order.status] || order.status
  const isCompleted = order.status === 'delivered' || order.status === 'completed'
  const isCancelled = order.status === 'cancelled'

  // Calculate subtotal and shipping dynamically based on order items
  const subtotal = order.order_items
    ? order.order_items.reduce((sum, item) => sum + Number(item.unit_price) * item.quantity, 0)
    : Number(order.total_amount)

  const shippingFee = Number(order.total_amount) - subtotal

  return (
    <div className="order-details-modal" role="dialog" aria-modal="true" aria-labelledby="order-modal-title">
      <div className="order-details-modal__backdrop" onClick={onClose} />
      <section className="order-details-modal__panel">
        <header className="order-details-modal__header">
          <h2 id="order-modal-title">تفاصيل الطلب #{order.order_number || order.id.slice(0, 8)}</h2>
          <button className="order-details-modal__close" type="button" aria-label="إغلاق" onClick={onClose}>×</button>
        </header>

        <div className="order-details-modal__body" dir="rtl">
          <div className="order-details-info-grid">
            <div className="order-info-block">
              <span>حالة الطلب</span>
              <p>
                <span className={`order-status-badge ${isCompleted ? 'order-status-badge--success' : isCancelled ? 'order-status-badge--danger' : 'order-status-badge--pending'}`}>
                  {statusLabel}
                </span>
              </p>
            </div>
            <div className="order-info-block">
              <span>تاريخ الطلب</span>
              <p>{new Date(order.placed_at || order.created_at).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
            <div className="order-info-block order-info-block--wide">
              <span>عنوان الشحن</span>
              <p style={{ whiteSpace: 'pre-line' }}>{order.shipping_address || 'غير محدد'}</p>
            </div>
          </div>

          <h3 className="order-details-subtitle">المنتجات</h3>
          <div className="order-details-items">
            {order.order_items && order.order_items.length > 0 ? (
              order.order_items.map((item) => (
                <article key={item.id} className="order-details-item">
                  <img src={item.image_url || productImageUrlFallback()} onError={handleProductImageError} alt={item.product_name} />
                  <div className="order-details-item__info">
                    <h4>{item.product_name}</h4>
                    <p>{item.quantity} × {formatCurrency(Number(item.unit_price))}</p>
                  </div>
                  <div className="order-details-item__total">
                    {formatCurrency(Number(item.unit_price) * item.quantity)}
                  </div>
                </article>
              ))
            ) : (
              <p style={{ color: 'var(--color-on-surface-variant)', fontSize: 'var(--font-size-body-md)' }}>لا توجد تفاصيل منتجات لهذا الطلب.</p>
            )}
          </div>

          <div className="order-details-summary">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-1)' }}>
              <span>المجموع الفرعي</span>
              <span>{formatCurrency(subtotal > 0 ? subtotal : Number(order.total_amount))}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-1)' }}>
              <span>الشحن</span>
              <span>{formatCurrency(shippingFee)}</span>
            </div>
            <div className="order-details-summary__grand" style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--color-outline-variant)', paddingTop: 'var(--space-2)', marginTop: 'var(--space-1)' }}>
              <span>الإجمالي</span>
              <span>{formatCurrency(Number(order.total_amount))}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
