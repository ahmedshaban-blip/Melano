import { useState, useEffect, useCallback } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import { customerRows, customerFromRow, createCustomer, deleteCustomer, createAdminUser } from '../../services/customerService.js'

function renderClientAddress(addressJson) {
  if (!addressJson) {
    return <p style={{ margin: '4px 0', color: 'var(--color-on-surface-variant)' }}>لا يوجد عنوان مسجل</p>
  }

  const trimmed = addressJson.trim()
  if (!trimmed.startsWith('[') && !trimmed.startsWith('{')) {
    return <p style={{ margin: '4px 0' }}>{addressJson}</p>
  }

  try {
    const parsed = JSON.parse(trimmed)
    const addresses = Array.isArray(parsed) ? parsed : [parsed]
    
    if (addresses.length === 0) {
      return <p style={{ margin: '4px 0', color: 'var(--color-on-surface-variant)' }}>لا يوجد عنوان مسجل</p>
    }

    const defaultAddr = addresses.find(addr => addr.isDefault) || addresses[0]

    return (
      <div style={{
        marginTop: '6px',
        padding: '12px',
        background: 'var(--color-surface-container-low, #f7f5f0)',
        borderRadius: '8px',
        border: '1px solid rgba(208, 197, 175, 0.2)',
        fontSize: '13px',
        lineHeight: '1.6'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-primary, #735c00)' }}>
            {defaultAddr.title === 'المنزل' ? 'home' : defaultAddr.title === 'العمل' ? 'work' : 'location_on'}
          </span>
          <span style={{ fontWeight: 'bold', color: 'var(--color-primary, #735c00)' }}>
            {defaultAddr.title || 'العنوان'}
          </span>
          {defaultAddr.isDefault && (
            <span style={{
              fontSize: '10px',
              background: 'rgba(115, 92, 0, 0.08)',
              color: 'var(--color-primary, #735c00)',
              padding: '1px 6px',
              borderRadius: '4px',
              fontWeight: 'bold',
              marginInlineStart: 'auto'
            }}>
              الافتراضي
            </span>
          )}
        </div>
        <p style={{ margin: '2px 0' }}><strong>الاسم:</strong> {defaultAddr.recipient}</p>
        <p style={{ margin: '2px 0' }}><strong>الشارع:</strong> {defaultAddr.street}</p>
        <p style={{ margin: '2px 0' }}><strong>المدينة:</strong> {defaultAddr.city}</p>
        {defaultAddr.phone && (
          <p style={{ margin: '2px 0' }} dir="ltr"><strong>الهاتف:</strong> {defaultAddr.phone}</p>
        )}
      </div>
    )
  } catch {
    return <p style={{ margin: '4px 0' }}>{addressJson}</p>
  }
}

export default function ClientsPage() {
  // Real data state
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // UI state
  const [searchTerm, setSearchTerm] = useState('')
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Add client form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'client',
    phone: '',
    address: '',
    status: 'نشط'
  })

  // Fetch customers from Supabase
  const fetchClients = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const rows = await customerRows()
      const mapped = rows.map((row, idx) => customerFromRow(row, idx))
      setClients(mapped)
    } catch (err) {
      console.error('Error fetching clients:', err)
      setError('حدث خطأ أثناء تحميل بيانات العملاء.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchClients()
  }, [fetchClients])

  // Dynamic stats from real data
  const totalClients = clients.length
  const activeClients = clients.filter(c => c.status === 'نشط').length
  const newClients = clients.filter(c => c.isNew).length
  const vipClients = clients.filter(c => c.orders >= 5).length

  // Filter clients
  const filteredClients = clients.filter((client) => {
    const term = searchTerm.toLowerCase()
    return (
      client.name.toLowerCase().includes(term) ||
      client.email.toLowerCase().includes(term) ||
      client.phone.includes(term)
    )
  })

  // Handlers
  const handleDeleteClient = async (id, name) => {
    if (!confirm(`هل أنت متأكد من حذف العميل "${name}" من سجلات الشركة؟`)) return
    try {
      await deleteCustomer(id)
      setClients(clients.filter((c) => c.id !== id))
      if (selectedClient && selectedClient.id === id) {
        setIsDetailsOpen(false)
        setSelectedClient(null)
      }
    } catch (err) {
      console.error('Error deleting client:', err)
      alert('حدث خطأ أثناء حذف العميل. يرجى المحاولة مرة أخرى.')
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleAddSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name || !formData.email) {
      alert('يرجى إدخال الاسم والبريد الإلكتروني.')
      return
    }
    if (formData.role === 'admin') {
      if (!formData.password || formData.password.length < 6) {
        alert('يرجى إدخال كلمة مرور لا تقل عن 6 أحرف لحساب المسؤول.')
        return
      }
    }
    setIsSubmitting(true)
    try {
      let newRow
      if (formData.role === 'admin') {
        newRow = await createAdminUser(formData)
      } else {
        newRow = await createCustomer(formData)
      }
      const newClient = customerFromRow(newRow, clients.length)
      setClients([newClient, ...clients])
      setIsAddOpen(false)
      setFormData({ name: '', email: '', password: '', role: 'client', phone: '', address: '', status: 'نشط' })
    } catch (err) {
      console.error('Error creating client:', err)
      alert(err.message || 'حدث خطأ أثناء إضافة العميل/المسؤول. يرجى المحاولة مرة أخرى.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const openDetails = (client) => {
    setSelectedClient(client)
    setIsDetailsOpen(true)
  }

  // Format spent amount
  const formatSpent = (raw) => {
    return `${Number(raw).toLocaleString('ar-EG')} جنيه`
  }

  return (
    <AdminLayout>
      {/* Header Actions */}
      <header className="dashboard-header">
        <div>
          <h2 className="font-headline-md text-headline-md text-primary tracking-tight">إدارة العملاء</h2>
          <p className="text-on-surface-variant font-body-md" style={{ marginTop: '4px' }}>
            المسؤول &gt; <span style={{ color: 'var(--color-primary)', fontWeight: '600' }}>العملاء</span>
          </p>
        </div>
        <div className="header-actions">
          <div className="search-input-wrapper">
            <span className="material-symbols-outlined search-icon">search</span>
            <input
              className="search-input"
              placeholder="ابحث بالاسم، البريد الإلكتروني أو الهاتف..."
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="add-product-btn" onClick={() => setIsAddOpen(true)}>
            <span className="material-symbols-outlined">person_add</span>
            إضافة عميل
          </button>
        </div>
      </header>

      {/* Stats Overview */}
      <section className="metrics-grid-container">
        <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
          <div className="icon-wrapper customers-icon" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--admin-color-tertiary-container)', color: 'var(--admin-color-tertiary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>group</span>
          </div>
          <div>
            <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>إجمالي العملاء</p>
            <p className="card-value" style={{ fontSize: '24px' }}>{loading ? '...' : totalClients.toLocaleString()}</p>
          </div>
        </div>
        <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
          <div className="icon-wrapper sales-icon" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(212, 175, 55, 0.15)', color: 'var(--color-primary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>person_celebrate</span>
          </div>
          <div>
            <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>النشطين</p>
            <p className="card-value" style={{ fontSize: '24px' }}>{loading ? '...' : activeClients.toLocaleString()}</p>
          </div>
        </div>
        <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
          <div className="icon-wrapper orders-icon" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(107, 92, 79, 0.15)', color: 'var(--color-secondary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>person_add</span>
          </div>
          <div>
            <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>جديد اليوم</p>
            <p className="card-value" style={{ fontSize: '24px' }}>{loading ? '...' : newClients}</p>
          </div>
        </div>
        <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
          <div className="icon-wrapper" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffe088', color: '#735c00' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>star</span>
          </div>
          <div>
            <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>عملاء مميزين</p>
            <p className="card-value" style={{ fontSize: '24px' }}>{loading ? '...' : vipClients}</p>
          </div>
        </div>
      </section>

      {/* Customers Table Container */}
      <section className="table-controls-wrapper">
        <div className="controls-bar" style={{ backgroundColor: 'var(--color-surface-container-lowest)' }}>
          <h3 className="font-headline-sm" style={{ fontSize: '20px', margin: 0, fontWeight: '600' }}>سجل العملاء</h3>
        </div>

        {/* Loading State */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '48px', color: 'var(--color-on-surface-variant)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '40px', display: 'block', marginBottom: '12px', opacity: 0.5 }}>hourglass_top</span>
            جارٍ تحميل بيانات العملاء...
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div style={{ textAlign: 'center', padding: '48px', color: 'var(--color-error)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '40px', display: 'block', marginBottom: '12px' }}>error_outline</span>
            {error}
            <br />
            <button className="add-product-btn" style={{ marginTop: '16px' }} onClick={fetchClients}>
              إعادة المحاولة
            </button>
          </div>
        )}

        {/* Table */}
        {!loading && !error && (
          <div className="table-responsive">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>العميل</th>
                  <th>تاريخ التسجيل</th>
                  <th>عدد الطلبات</th>
                  <th>إجمالي المشتريات</th>
                  <th>الحالة</th>
                  <th style={{ textAlign: 'left' }}>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.length > 0 ? (
                  filteredClients.map((client) => (
                    <tr key={client.id}>
                      <td>
                        <div className="product-info-cell">
                          <div className={`profile-avatar ${client.avatarClass}`} style={{ width: '36px', height: '36px', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', fontWeight: 'bold' }}>
                            {client.avatar}
                          </div>
                          <div>
                            <p className="product-name-txt" style={{ fontSize: '14px' }}>{client.name}</p>
                            <p className="product-sku-txt">{client.email}</p>
                          </div>
                        </div>
                      </td>
                      <td>{client.joined}</td>
                      <td style={{ fontWeight: '500' }}>{client.orders}</td>
                      <td style={{ fontWeight: '600', color: 'var(--color-primary)' }}>{formatSpent(client.spentRaw)}</td>
                      <td>
                        <span className={`status-badge-pill ${client.status === 'نشط' ? 'badge-available' : 'badge-out-of-stock'}`}>
                          {client.status}
                        </span>
                      </td>
                      <td>
                        <div className="action-icons-wrapper">
                          <button className="edit-btn" onClick={() => openDetails(client)} style={{ fontSize: '13px', fontWeight: '600', textDecoration: 'underline' }}>
                            عرض التفاصيل
                          </button>
                          <button className="delete-btn" onClick={() => handleDeleteClient(client.id, client.name)}>
                            <span className="material-symbols-outlined">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: 'rgba(77, 70, 53, 0.5)' }}>
                      لم يتم العثور على أي عملاء مطابقين لعملية البحث.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && (
          <div className="pagination-bar">
            <p className="pagination-info">عرض {filteredClients.length} من {totalClients} عميلاً</p>
            <div className="pagination-controls">
              <button className="page-btn" disabled>السابق</button>
              <button className="page-btn active-page">1</button>
              <button className="page-btn" disabled>التالي</button>
            </div>
          </div>
        )}
      </section>

      {/* Slide-out Add Client Drawer Modal */}
      <div className={`product-drawer-overlay ${isAddOpen ? 'show' : ''}`} onClick={() => setIsAddOpen(false)}></div>
      <div className={`product-drawer-container ${isAddOpen ? 'show' : ''}`}>
        <div className="drawer-header">
          <h3>{formData.role === 'admin' ? 'إضافة مسؤول جديد (Admin)' : 'إضافة عميل جديد'}</h3>
          <button className="close-btn" onClick={() => setIsAddOpen(false)}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="drawer-body">
          <form className="drawer-form" onSubmit={handleAddSubmit}>
            <div className="form-group">
              <label>نوع الحساب</label>
              <div className="radio-group">
                <label className="radio-label">
                  <input
                    type="radio"
                    name="role"
                    value="client"
                    checked={formData.role === 'client'}
                    onChange={handleInputChange}
                  />
                  <span>عميل (Client)</span>
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    name="role"
                    value="admin"
                    checked={formData.role === 'admin'}
                    onChange={handleInputChange}
                  />
                  <span>مسؤول (Admin)</span>
                </label>
              </div>
            </div>

            <div className="form-group">
              <label>الاسم الكامل</label>
              <input
                className="form-input"
                placeholder={formData.role === 'admin' ? "مثال: المدير العام" : "مثال: أحمد محمد"}
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>البريد الإلكتروني</label>
              <input
                className="form-input"
                placeholder="admin@melano.com"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            {formData.role === 'admin' && (
              <div className="form-group">
                <label>كلمة المرور</label>
                <input
                  className="form-input"
                  placeholder="••••••••"
                  type="password"
                  name="password"
                  value={formData.password || ''}
                  onChange={handleInputChange}
                  required
                  minLength={6}
                />
              </div>
            )}

            {formData.role === 'client' && (
              <>
                <div className="form-group">
                  <label>الهاتف</label>
                  <input
                    className="form-input"
                    placeholder="01xxxxxxxxx"
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>عنوان الشحن</label>
                  <input
                    className="form-input"
                    placeholder="العنوان الكامل"
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>الحالة الأولية</label>
                  <div className="radio-group">
                    <label className="radio-label">
                      <input
                        type="radio"
                        name="status"
                        value="نشط"
                        checked={formData.status === 'نشط'}
                        onChange={handleInputChange}
                      />
                      <span>نشط</span>
                    </label>
                    <label className="radio-label">
                      <input
                        type="radio"
                        name="status"
                        value="غير نشط"
                        checked={formData.status === 'غير نشط'}
                        onChange={handleInputChange}
                      />
                      <span>غير نشط</span>
                    </label>
                  </div>
                </div>
              </>
            )}
          </form>
        </div>
        <div className="drawer-footer">
          <button className="cancel-btn" onClick={() => setIsAddOpen(false)} disabled={isSubmitting}>
            إلغاء
          </button>
          <button className="submit-btn" onClick={handleAddSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'جارٍ الحفظ...' : 'حفظ العميل'}
          </button>
        </div>
      </div>

      {/* Slide-out Client Details Drawer */}
      <div className={`product-drawer-overlay ${isDetailsOpen ? 'show' : ''}`} onClick={() => setIsDetailsOpen(false)}></div>
      <div className={`product-drawer-container ${isDetailsOpen ? 'show' : ''}`} style={{ maxWidth: '480px' }}>
        <div className="drawer-header">
          <h3>بيانات العميل</h3>
          <button className="close-btn" onClick={() => setIsDetailsOpen(false)}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="drawer-body">
          {selectedClient && (
            <div>
              {/* Profile Block */}
              <div className="drawer-detail-section" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '24px' }}>
                <div className={`profile-avatar ${selectedClient.avatarClass}`} style={{ width: '64px', height: '64px', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', fontWeight: 'bold', marginBottom: '12px' }}>
                  {selectedClient.avatar}
                </div>
                <h4 style={{ fontSize: '18px', fontWeight: 'bold', margin: '0 0 4px 0', color: 'var(--color-on-surface)' }}>{selectedClient.name}</h4>
                <p style={{ margin: 0, fontSize: '13px', color: 'var(--color-on-surface-variant)' }}>{selectedClient.email}</p>
                <span className={`status-badge-pill ${selectedClient.status === 'نشط' ? 'badge-available' : 'badge-out-of-stock'}`} style={{ marginTop: '12px', fontSize: '10px' }}>
                  {selectedClient.status}
                </span>
                {selectedClient.loyaltyTier && (
                  <span style={{ marginTop: '8px', fontSize: '11px', color: '#735c00', fontWeight: '600', background: '#ffe088', padding: '2px 10px', borderRadius: '12px' }}>
                    {selectedClient.loyaltyTier}
                  </span>
                )}
              </div>

              {/* Purchase Summaries */}
              <h5 className="font-label-md text-on-surface" style={{ borderBottom: '1px solid rgba(208, 197, 175, 0.25)', paddingBottom: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: 'bold' }}>
                النشاط التجاري
              </h5>
              <div className="drawer-detail-section">
                <div className="drawer-detail-row">
                  <span className="detail-label">تاريخ التسجيل</span>
                  <span className="detail-val">{selectedClient.joined}</span>
                </div>
                <div className="drawer-detail-row">
                  <span className="detail-label">عدد الطلبات</span>
                  <span className="detail-val">{selectedClient.orders}</span>
                </div>
                <div className="drawer-detail-row">
                  <span className="detail-label">إجمالي المدفوعات</span>
                  <span className="detail-val highlight-val">{formatSpent(selectedClient.spentRaw)}</span>
                </div>
              </div>

              {/* Shipping Information */}
              <h5 className="font-label-md text-on-surface" style={{ borderBottom: '1px solid rgba(208, 197, 175, 0.25)', paddingBottom: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: 'bold' }}>
                تفاصيل الاتصال والشحن
              </h5>
              <div className="drawer-address-block" style={{ marginBottom: '24px' }}>
                <p className="address-name" style={{ fontSize: '14px', color: 'var(--color-on-surface-variant)' }}>العنوان المعتمد</p>
                {renderClientAddress(selectedClient.address)}
                <p style={{ margin: '8px 0 4px 0', fontWeight: '500', color: 'var(--color-on-surface)' }}>الهاتف</p>
                <p style={{ margin: '4px 0' }} dir="ltr">{selectedClient.phone || 'لا يوجد رقم هاتف'}</p>
              </div>
            </div>
          )}
        </div>
        <div className="drawer-footer" style={{ borderTop: '1px solid rgba(208, 197, 175, 0.25)' }}>
          <button className="cancel-btn" onClick={() => setIsDetailsOpen(false)}>
            إغلاق
          </button>
          <button className="submit-btn" onClick={() => setIsDetailsOpen(false)}>
            تم
          </button>
        </div>
      </div>
    </AdminLayout>
  )
}
