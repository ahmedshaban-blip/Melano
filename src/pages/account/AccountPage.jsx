import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { recentOrders } from '../../data/orders.js'
import { customerProfile } from '../../data/user.js'
import { formatCurrency } from '../../data/products.js'

export default function AccountPage() {
  const [activeSection, setActiveSection] = useState('all') // 'all', 'orders', 'addresses'
  const [isEditing, setIsEditing] = useState(false)
  const [profile, setProfile] = useState(customerProfile)
  const [editForm, setEditForm] = useState({
    name: customerProfile.name,
    email: customerProfile.email,
    phone: customerProfile.phone,
    birthday: customerProfile.birthday,
  })

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setEditForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSave = (e) => {
    e.preventDefault()
    setProfile((prev) => ({ ...prev, ...editForm }))
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditForm({
      name: profile.name,
      email: profile.email,
      phone: profile.phone,
      birthday: profile.birthday,
    })
    setIsEditing(false)
  }

  return (
    <StorefrontLayout>
      <section className="account-page app-container">
        <div className="account-layout">

          {/* Account Side Navigation */}
          <aside className="account-sidebar">
            <div className="account-sidebar__card">
              <div className="account-profile-header">
                <div className="account-avatar-wrapper">
                  <img src={profile.avatar} alt="الملف الشخصي" />
                </div>
                <div>
                  <h2 className="account-profile-name">{profile.name}</h2>
                  <p className="account-profile-tier">{profile.tier}</p>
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
                <Link to="/login" className="account-nav-item account-nav-item--logout">
                  <span className="material-symbols-outlined">logout</span>
                  <span>تسجيل الخروج</span>
                </Link>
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
                            onChange={handleInputChange}
                            required
                            style={{ direction: 'ltr', textAlign: 'right' }}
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
                        <div className="account-form-group">
                          <label htmlFor="birthday">تاريخ الميلاد</label>
                          <input
                            type="text"
                            id="birthday"
                            name="birthday"
                            value={editForm.birthday}
                            onChange={handleInputChange}
                            required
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
                        <span>تاريخ الميلاد</span>
                        <p>{profile.birthday}</p>
                      </div>
                    </div>
                  )}
                </section>

                {/* Loyalty Card */}
                <section className="account-loyalty-card">
                  <div className="loyalty-card-glow"></div>
                  <div className="loyalty-card-content">
                    <div className="loyalty-header">
                      <h3>MILANO PRIVÉ</h3>
                      <p>{profile.tier}</p>
                    </div>
                    <div className="loyalty-points">
                      <p className="points-number">{profile.loyaltyPoints}</p>
                      <p className="points-label">نقاط الولاء المتاحة</p>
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
                      {recentOrders.map((order) => (
                        <tr key={order.id}>
                          <td className="order-id">#{order.id}</td>
                          <td className="order-date">{order.placedAt}</td>
                          <td>
                            <span
                              className={`order-status-badge ${order.status === 'تم التوصيل'
                                  ? 'order-status-badge--success'
                                  : 'order-status-badge--pending'
                                }`}
                            >
                              {order.status}
                            </span>
                          </td>
                          <td className="order-total text-left">{formatCurrency(order.total)}</td>
                          <td className="text-center">
                            <button className="order-action-btn">التفاصيل</button>
                          </td>
                        </tr>
                      ))}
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
                  {profile.addresses.map((address) => (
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
    </StorefrontLayout>
  )
}
