import { useState } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'

export default function ClientsPage() {
  // Mock clients database
  const [clients, setClients] = useState([
    {
      id: 1,
      name: 'إيلينا بيانكي',
      email: 'ebianchi@gmail.com',
      joined: '12 أكتوبر 2024',
      orders: 8,
      spent: '€1,245.00',
      spentRaw: 1245.00,
      status: 'نشط',
      phone: '+39 02 1234 5678',
      address: 'شارع موسكوفا، 33, 20121 ميلانو (MI)، إيطاليا',
      avatar: 'EB',
      avatarClass: 'bg-secondary-fixed text-on-secondary-fixed',
      isNew: false
    },
    {
      id: 2,
      name: 'ماركو روسي',
      email: 'm.rossi@outlook.it',
      joined: '10 أكتوبر 2024',
      orders: 3,
      spent: '€280.00',
      spentRaw: 280.00,
      status: 'نشط',
      phone: '+39 02 8765 4321',
      address: 'شارع تورينو، 12, 20123 ميلانو (MI)، إيطاليا',
      avatar: 'MR',
      avatarClass: 'bg-primary-fixed-dim text-on-primary-fixed',
      isNew: false
    },
    {
      id: 3,
      name: 'صوفيا موريتي',
      email: 'sofia.m@yahoo.com',
      joined: '05 أكتوبر 2024',
      orders: 12,
      spent: '€3,450.00',
      spentRaw: 3450.00,
      status: 'نشط',
      phone: '+39 02 9988 7766',
      address: 'ساحة ديل دومو، 5, 20121 ميلانو (MI)، إيطاليا',
      avatar: 'SM',
      avatarClass: 'bg-surface-dim text-on-surface',
      isNew: false
    },
    {
      id: 4,
      name: 'لوكا أرجنتو',
      email: 'luca.a@gmail.com',
      joined: '01 أكتوبر 2024',
      orders: 1,
      spent: '€1,250.00',
      spentRaw: 1250.00,
      status: 'غير نشط',
      phone: '+39 02 5544 3322',
      address: 'شارع مانزوني، 45, 20121 ميلانو (MI)، إيطاليا',
      avatar: 'LA',
      avatarClass: 'bg-secondary-fixed text-on-secondary-fixed',
      isNew: false
    }
  ])

  // UI state
  const [searchTerm, setSearchTerm] = useState('')
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  // Add client form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    status: 'نشط'
  })

  // Dynamic calculations with offset to simulate massive database
  const totalClients = 8936 + clients.length
  const activeClients = 3416 + clients.filter(c => c.status === 'نشط').length
  const newClients = 111 + clients.filter(c => c.isNew).length
  const vipClients = 241 + clients.filter(c => c.orders >= 5).length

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
  const handleDeleteClient = (id, name) => {
    if (confirm(`هل أنت متأكد من حذف العميل "${name}" من سجلات الشركة؟`)) {
      setClients(clients.filter((c) => c.id !== id))
      if (selectedClient && selectedClient.id === id) {
        setIsDetailsOpen(false)
      }
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const handleAddSubmit = (e) => {
    e.preventDefault()
    if (!formData.name || !formData.email) {
      alert('يرجى إدخال اسم العميل والبريد الإلكتروني.')
      return
    }

    // Generate avatar initials
    const nameParts = formData.name.split(' ')
    const initials = nameParts.map(p => p[0]).slice(0, 2).join('').toUpperCase()

    // Random styling class for avatar
    const bgClasses = [
      'bg-secondary-fixed text-on-secondary-fixed',
      'bg-primary-fixed-dim text-on-primary-fixed',
      'bg-surface-dim text-on-surface'
    ]
    const randomClass = bgClasses[Math.floor(Math.random() * bgClasses.length)]

    const newClient = {
      id: Date.now(),
      name: formData.name,
      email: formData.email,
      joined: 'اليوم',
      orders: 0,
      spent: '€0.00',
      spentRaw: 0,
      status: formData.status,
      phone: formData.phone || '-',
      address: formData.address || '-',
      avatar: initials || 'C',
      avatarClass: randomClass,
      isNew: true
    }

    setClients([newClient, ...clients])
    setIsAddOpen(false)

    // Reset Form
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      status: 'نشط'
    })
  }

  const openDetails = (client) => {
    setSelectedClient(client)
    setIsDetailsOpen(true)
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
          <div className="icon-wrapper customers-icon" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', backgroundColor: 'var(--admin-color-tertiary-container)', color: 'var(--admin-color-tertiary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>group</span>
          </div>
          <div>
            <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>إجمالي العملاء</p>
            <p className="card-value" style={{ fontSize: '24px' }}>{totalClients.toLocaleString()}</p>
          </div>
        </div>
        <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
          <div className="icon-wrapper sales-icon" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', backgroundColor: 'rgba(212, 175, 55, 0.15)', color: 'var(--color-primary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>person_celebrate</span>
          </div>
          <div>
            <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>النشطين</p>
            <p className="card-value" style={{ fontSize: '24px' }}>{activeClients.toLocaleString()}</p>
          </div>
        </div>
        <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
          <div className="icon-wrapper orders-icon" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', backgroundColor: 'rgba(107, 92, 79, 0.15)', color: 'var(--color-secondary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>person_add</span>
          </div>
          <div>
            <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>جديد اليوم</p>
            <p className="card-value" style={{ fontSize: '24px' }}>{newClients}</p>
          </div>
        </div>
        <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
          <div className="icon-wrapper" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', backgroundColor: '#ffe088', color: '#735c00' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>star</span>
          </div>
          <div>
            <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>عملاء مميزين</p>
            <p className="card-value" style={{ fontSize: '24px' }}>{vipClients}</p>
          </div>
        </div>
      </section>

      {/* Customers Table Container */}
      <section className="table-controls-wrapper">
        <div className="controls-bar" style={{ backgroundColor: 'var(--color-surface-container-lowest)' }}>
          <h3 className="font-headline-sm" style={{ fontSize: '20px', margin: 0, fontWeight: '600' }}>سجل العملاء</h3>
        </div>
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
                    <td style={{ fontWeight: '600', color: 'var(--color-primary)' }}>{client.spent}</td>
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

        {/* Pagination */}
        <div className="pagination-bar">
          <p className="pagination-info">عرض 1 إلى {filteredClients.length} من {totalClients} عميلاً</p>
          <div className="pagination-controls">
            <button className="page-btn" disabled>السابق</button>
            <button className="page-btn active-page">1</button>
            <button className="page-btn" onClick={() => alert('تحميل الصفحة التالية...')}>التالي</button>
          </div>
        </div>
      </section>

      {/* Slide-out Add Client Drawer Modal */}
      <div className={`product-drawer-overlay ${isAddOpen ? 'show' : ''}`} onClick={() => setIsAddOpen(false)}></div>
      <div className={`product-drawer-container ${isAddOpen ? 'show' : ''}`}>
        <div className="drawer-header">
          <h3>إضافة عميل جديد</h3>
          <button className="close-btn" onClick={() => setIsAddOpen(false)}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="drawer-body">
          <form className="drawer-form" onSubmit={handleAddSubmit}>
            <div className="form-group">
              <label>الاسم الكامل</label>
              <input 
                className="form-input" 
                placeholder="مثال: ماركو روسي" 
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
                placeholder="marco.rossi@domain.com" 
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>الهاتف</label>
              <input 
                className="form-input" 
                placeholder="+39 02 1234 5678" 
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
                placeholder="شارع موسكوفا، 33, 20121 ميلانو" 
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
          </form>
        </div>
        <div className="drawer-footer">
          <button className="cancel-btn" onClick={() => setIsAddOpen(false)}>
            إلغاء
          </button>
          <button className="submit-btn" onClick={handleAddSubmit}>
            حفظ العميل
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
                  <span className="detail-val highlight-val">{selectedClient.spent}</span>
                </div>
              </div>

              {/* Shipping Information */}
              <h5 className="font-label-md text-on-surface" style={{ borderBottom: '1px solid rgba(208, 197, 175, 0.25)', paddingBottom: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: 'bold' }}>
                تفاصيل الاتصال والشحن
              </h5>
              <div className="drawer-address-block" style={{ marginBottom: '24px' }}>
                <p className="address-name" style={{ fontSize: '14px', color: 'var(--color-on-surface-variant)' }}>العنوان المعتمد</p>
                <p style={{ margin: '4px 0' }}>{selectedClient.address}</p>
                <p style={{ margin: '8px 0 4px 0', fontWeight: '500', color: 'var(--color-on-surface)' }}>الهاتف</p>
                <p style={{ margin: '4px 0' }} dir="ltr">{selectedClient.phone}</p>
              </div>
            </div>
          )}
        </div>
        <div className="drawer-footer" style={{ borderTop: '1px solid rgba(208, 197, 175, 0.25)' }}>
          <button className="cancel-btn" onClick={() => alert('تحميل تقرير سجل الشراء للعميل...')}>
            سجل المشتريات
          </button>
          <button className="submit-btn" onClick={() => setIsDetailsOpen(false)}>
            إغلاق
          </button>
        </div>
      </div>
    </AdminLayout>
  )
}
