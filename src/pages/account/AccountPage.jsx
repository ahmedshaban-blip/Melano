import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { EmptyState } from '../../components/common/EmptyState.jsx'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { supabase } from '../../lib/supabaseClient.js'
import {
  getOrCreateCustomerProfile,
  updateCustomerProfile,
  customerFromRow,
} from '../../services/customerService.js'
import { formatCurrency } from '../../services/productService.js'
import { orderStatusLabels } from '../../services/orderService.js'


export default function AccountPage() {
  const { isLoadingSession, user } = useAuthSession()
  const navigate = useNavigate()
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


  if (isLoadingSession || isLoadingProfile) {
    return (
      <StorefrontLayout>
        <section className="account-page app-container" style={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
          <p className="text-on-surface-variant font-body-md">جاري تحميل بيانات الحساب...</p>
        </section>
      </StorefrontLayout>
    )
  }

  if (!user || !profile) {
    return (
      <StorefrontLayout>
        <section className="account-page app-container" style={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
          <EmptyState
            title="تسجيل الدخول مطلوب"
            description={(
              <>
                يرجى تسجيل الدخول أولاً للوصول إلى حسابك. <Link to="/login">تسجيل الدخول</Link>
              </>
            )}
          />
        </section>
      </StorefrontLayout>
    )
  }

  // Prepare addresses list using database address if available
  const userAddresses = profile.address && profile.address !== '-' ? [
    {
      id: 'default',
      title: 'عنوان الشحن الافتراضي',
      recipient: profile.name,
      street: profile.address,
      city: 'مصر',
      phone: profile.phone,
      isDefault: true
    }
  ] : []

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
                  <span>قائمة الأمنيات</span>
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
                  <div className="address-card address-card--add-new">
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
                        <button className="address-options-btn" aria-label="خيارات العنوان">
                          <span className="material-symbols-outlined">more_vert</span>
                        </button>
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
        <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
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
                  <img src={item.image_url || 'https://placehold.co/100x120?text=Melano'} alt={item.product_name} />
                  <div className="order-details-item__info">
                    <h4>{item.product_name}</h4>
                    {item.product_sku && <small>SKU: {item.product_sku}</small>}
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
