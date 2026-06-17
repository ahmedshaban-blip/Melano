import { useState } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'

export default function OrdersPage() {
  // Mock orders database
  const [orders, setOrders] = useState([
    {
      id: 'ORD-9421',
      client: 'إيلينا بيانكي',
      avatar: 'EB',
      avatarClass: 'bg-secondary-fixed text-on-secondary-fixed',
      date: '12 أكتوبر 2024',
      total: '€245.00',
      totalRaw: 245.00,
      status: 'new',
      phone: '+39 02 1234 5678',
      address: 'شارع موسكوفا، 33, 20121 ميلانو (MI)، إيطاليا',
      items: [
        {
          name: 'إيسنس دي ميلانو EDP',
          meta: '50 مل | الكمية: 1',
          price: '€185.00',
          imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBZn1CAZ-TKUQwfMOPCEy_MdAXwtqw6N2YsZTYB5bcPkF4PeetDbRpzrsB4jJF6C1xRBXg3EGOExLG-AF6S46Pi9HZ8l9r0e3QWQ4KEJbvLZU-Pgyz88_Rlp1s0N0AEApHU6xJDYho1Y4Dq9Ape3MoZovC1dl82vRZTDNnscT1ShK_oLlh4SeIkxhJe9QEWmel3aLcTnlBzG-WgTY9fzur124h2tU6r5WGuGW-iqYF4qzONZtbteAfrvWNB24AW5KNrq3NU0JsGR2o'
        },
        {
          name: 'أحمر شفاه فيلفيت ماتر',
          meta: 'روزي كلاسيك | الكمية: 2',
          price: '€60.00',
          imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB9V71ml8RSqEGGLXCMqRLqNeGfpuSUtmu2eqsC8LR7IiqsOy_k-W7l16i004qmLWGQeGz5sdXxsb9uaSmaXYuukeRC8HeVXs-gg-JJPi11JjQFExjpGM42I-0JQFqnIOqQxqEa_zsJqleS9vwN7TmjxkNFbBLB_JoTVKrDS2nUVdUmnqjeAOCjyKOX6B_OXr3RihDWVqwlroUQqwMGPCb2emDRjEE0cgGZFBxOx_8AiTT4TvNC1qniq6rg2qUx8Bnsn494l8Y3DEE'
        }
      ]
    },
    {
      id: 'ORD-9418',
      client: 'ماركو روسي',
      avatar: 'MR',
      avatarClass: 'bg-primary-fixed-dim text-on-primary-fixed',
      date: '11 أكتوبر 2024',
      total: '€89.50',
      totalRaw: 89.50,
      status: 'processing',
      phone: '+39 02 8765 4321',
      address: 'شارع تورينو، 12, 20123 ميلانو (MI)، إيطاليا',
      items: [
        {
          name: 'كريم أساس الحرير المضيء',
          meta: 'SKU: ML-293 | الكمية: 1',
          price: '€89.50',
          imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAm-ykBD9w7abcmVOnWd1erIv2C2xoGUoUeHYHazXW_jQWevQEavoL9MKSRMdUPxT7oLlpFXRggmUogoptnLerTWcFER36KuhHZFeI6wjfiAcNAztNwHJnpD5ATceQBQrAWl7fq02Wo9caGs4pBNiPvLK681nitqeS0vB_RqDbSkSb1po7D7XuRnAqKHTuQksSTCC5VZZabArD9VhcFQW_3upjQnchgkVLv8NeOkZqmGM7xYB7fsii7YNGK3UiCHQ_TUm2esaZuyOY'
        }
      ]
    },
    {
      id: 'ORD-9415',
      client: 'صوفيا موريتي',
      avatar: 'SM',
      avatarClass: 'bg-surface-dim text-on-surface',
      date: '11 أكتوبر 2024',
      total: '€412.00',
      totalRaw: 412.00,
      status: 'shipped',
      phone: '+39 02 9988 7766',
      address: 'ساحة ديل دومو، 5, 20121 ميلانو (MI)، إيطاليا',
      items: [
        {
          name: 'عطر أود فيلفيت',
          meta: 'SKU: ML-812 | الكمية: 2',
          price: '€290.00',
          imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBm61FhdybFLFmBYf_1K-ej1cGdUSgUprLwyMLbfR-Q1A5P_tEJ4RiiABTZGvdWHKtFB0watoPuGGQFv8aMpP_3y4F_cNQVJBI_o2DZZ-7y0peF1x_SbnCivBFAjZGqcS7xg5yNKeQ0nC42AQDsfGXukJmoVwD1NwttmaB8vm-RdBNoqi8TLNRyUyX9WayV7HnEER61AwRUsWS_xfAINGIufFd9UAeQ3g3H-Jxtm3mDVreg5cbEfthCHw9aSONXZI81xtXhAQPPcfE'
        },
        {
          name: 'أحمر شفاه كرمسون فيلفيت',
          meta: 'SKU: ML-044 | الكمية: 3',
          price: '€122.00',
          imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBVWYaa5h_mSufbcPtUfLIpaLLXv61gsUBOhWOa2OCkdiXoyMiEEjsPaWSmLxFVnDaJh7wr8_oOQJfA2NZ0ePb3lfURUaKKiHZ6mn25I-tEEeIZkoxal4nECqLNUUYx_pabZBp6Go4JJe0v4YtqVB2eOdD1hg2UFNOvsBrntxmzEHiW3IO_mGQzyaA3SSGQDRoCD35FZApNGjCCsIypMud-CR2ylJFg4smHpbL8-UMFqG2re2eYPHa37c6PPims41iN06Lslha1YCE'
        }
      ]
    },
    {
      id: 'ORD-9409',
      client: 'لوكا أرجنتو',
      avatar: 'LA',
      avatarClass: 'bg-secondary-fixed text-on-secondary-fixed',
      date: '10 أكتوبر 2024',
      total: '€1,250.00',
      totalRaw: 1250.00,
      status: 'delivered',
      phone: '+39 02 5544 3322',
      address: 'شارع مانزوني، 45, 20121 ميلانو (MI)، إيطاليا',
      items: [
        {
          name: 'مجموعة هدايا ميلانو الفاخرة',
          meta: 'إصدار محدود | الكمية: 5',
          price: '€1,250.00',
          imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCnKoxFrT0Ny3uXHf-5fWrZ0oQEZxfFvRDJq_TeddFM0elWcYg7Qr6QfBRhgy_SLHC89QGr6JDFPFqKVXuQecuxeZMas2SoYAxsZBg5B3sF52Se_woAZe89ua28bsyCtRGVfLxO4gOzv9ScRQBSBAbinicBNnZxiygbtVMVaK_PpPD4kYbfnxqB_b8Wx3_o1oBqm80X80VIZIMjE6tYc0JAFLbAQ_U_vqeyuLzv_HODyulDP-121X0hMUmy8ZdYTIeMpL_h0ZlnXsY'
        }
      ]
    }
  ])

  // UI state
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  // Calculations with offsets
  const totalOrders = 1280 + orders.length
  const pendingOrders = 46 + orders.filter(o => o.status === 'new' || o.status === 'processing').length
  const shippedOrders = 111 + orders.filter(o => o.status === 'shipped').length
  const completedOrders = 1123 + orders.filter(o => o.status === 'delivered').length

  // Filter logic
  const filteredOrders = orders.filter((order) => {
    const term = searchTerm.toLowerCase()
    return (
      order.id.toLowerCase().includes(term) ||
      order.client.toLowerCase().includes(term) ||
      order.status.toLowerCase().includes(term)
    )
  })

  // Handlers
  const handleStatusChange = (id, newStatus) => {
    setOrders(orders.map((o) => (o.id === id ? { ...o, status: newStatus } : o)))
    if (selectedOrder && selectedOrder.id === id) {
      setSelectedOrder({ ...selectedOrder, status: newStatus })
    }
  }

  const openDetailsDrawer = (order) => {
    setSelectedOrder(order)
    setIsDrawerOpen(true)
  }

  return (
    <AdminLayout>
      {/* Header Actions */}
      <header className="dashboard-header">
        <div>
          <h2 className="font-headline-md text-headline-md text-primary tracking-tight">إدارة الطلبات</h2>
          <p className="text-on-surface-variant font-body-md" style={{ marginTop: '4px' }}>
            المسؤول &gt; <span style={{ color: 'var(--color-primary)', fontWeight: '600' }}>الطلبات</span>
          </p>
        </div>
        <div className="header-actions">
          <div className="search-input-wrapper">
            <span className="material-symbols-outlined search-icon">search</span>
            <input 
              className="search-input" 
              placeholder="البحث في الطلبات..." 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="export-btn" onClick={() => alert('تم تصدير الطلبات كملف CSV.')}>
            <span className="material-symbols-outlined" style={{ verticalAlign: 'middle', marginLeft: '6px' }}>download</span>
            تصدير CSV
          </button>
        </div>
      </header>

      {/* Stats Overview */}
      <section className="metrics-grid-container">
        <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
          <div className="icon-wrapper orders-icon" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', backgroundColor: 'rgba(107, 92, 79, 0.15)', color: 'var(--color-secondary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>shopping_basket</span>
          </div>
          <div>
            <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>إجمالي الطلبات</p>
            <p className="card-value" style={{ fontSize: '24px' }}>{totalOrders.toLocaleString()}</p>
          </div>
        </div>
        <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
          <div className="icon-wrapper sales-icon" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', backgroundColor: 'rgba(212, 175, 55, 0.15)', color: 'var(--color-primary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>pending_actions</span>
          </div>
          <div>
            <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>قيد التنفيذ</p>
            <p className="card-value" style={{ fontSize: '24px' }}>{pendingOrders}</p>
          </div>
        </div>
        <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
          <div className="icon-wrapper customers-icon" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', backgroundColor: 'var(--admin-color-tertiary-container)', color: 'var(--admin-color-tertiary)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>local_shipping</span>
          </div>
          <div>
            <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>في الطريق</p>
            <p className="card-value" style={{ fontSize: '24px' }}>{shippedOrders}</p>
          </div>
        </div>
        <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
          <div className="icon-wrapper" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyCenter: 'center', backgroundColor: '#d1fae5', color: '#065f46' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>check_circle</span>
          </div>
          <div>
            <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>مكتملة</p>
            <p className="card-value" style={{ fontSize: '24px' }}>{completedOrders.toLocaleString()}</p>
          </div>
        </div>
      </section>

      {/* Orders Table Container */}
      <section className="table-controls-wrapper">
        <div className="controls-bar" style={{ backgroundColor: 'var(--color-surface-container-lowest)' }}>
          <h3 className="font-headline-sm" style={{ fontSize: '20px', margin: 0, fontWeight: '600' }}>سجل الطلبات</h3>
        </div>
        <div className="table-responsive">
          <table className="admin-data-table">
            <thead>
              <tr>
                <th>رقم الطلب</th>
                <th>العميل</th>
                <th>التاريخ</th>
                <th>الإجمالي</th>
                <th>الحالة</th>
                <th style={{ textAlign: 'left' }}>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length > 0 ? (
                filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>#{order.id}</td>
                    <td>
                      <div className="product-info-cell">
                        <div className={`profile-avatar ${order.avatarClass}`} style={{ width: '32px', height: '32px', fontSize: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px', fontWeight: 'bold' }}>
                          {order.avatar}
                        </div>
                        <span className="product-name-txt" style={{ fontSize: '14px' }}>{order.client}</span>
                      </div>
                    </td>
                    <td>{order.date}</td>
                    <td style={{ fontWeight: '600', color: 'var(--color-on-surface)' }}>{order.total}</td>
                    <td>
                      <select 
                        className={`status-dropdown-badge status-${order.status}`}
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      >
                        <option value="new">جديد</option>
                        <option value="processing">قيد التنفيذ</option>
                        <option value="shipped">تم الشحن</option>
                        <option value="delivered">تم التوصيل</option>
                      </select>
                    </td>
                    <td>
                      <div className="action-icons-wrapper">
                        <button className="edit-btn" onClick={() => openDetailsDrawer(order)} style={{ fontSize: '13px', fontWeight: '600', textDecoration: 'underline' }}>
                          عرض التفاصيل
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: 'rgba(77, 70, 53, 0.5)' }}>
                    لم يتم العثور على أي طلبات مطابقة لعملية البحث.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="pagination-bar">
          <p className="pagination-info">عرض 1 إلى {filteredOrders.length} من {totalOrders} طلباً</p>
          <div className="pagination-controls">
            <button className="page-btn" disabled>السابق</button>
            <button className="page-btn active-page">1</button>
            <button className="page-btn" onClick={() => alert('تحميل الصفحة 2...')}>2</button>
            <button className="page-btn" onClick={() => alert('تحميل الصفحة التالية...')}>التالي</button>
          </div>
        </div>
      </section>

      {/* Slide-out Order Details Drawer */}
      <div className={`product-drawer-overlay ${isDrawerOpen ? 'show' : ''}`} onClick={() => setIsDrawerOpen(false)}></div>
      <div className={`product-drawer-container ${isDrawerOpen ? 'show' : ''}`} style={{ maxWidth: '480px' }}>
        <div className="drawer-header">
          <h3>تفاصيل الطلب</h3>
          <button className="close-btn" onClick={() => setIsDrawerOpen(false)}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="drawer-body">
          {selectedOrder && (
            <div>
              {/* Order Summary Block */}
              <div className="drawer-detail-section">
                <div className="drawer-detail-row">
                  <span className="detail-label">رقم الطلب</span>
                  <span className="detail-val highlight-val">#{selectedOrder.id}</span>
                </div>
                <div className="drawer-detail-row">
                  <span className="detail-label">تاريخ الطلب</span>
                  <span className="detail-val" dir="ltr">{selectedOrder.date}</span>
                </div>
                <div className="drawer-detail-row">
                  <span className="detail-label">طريقة الدفع</span>
                  <span className="detail-val" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span className="material-symbols-outlined text-sm text-green-600" style={{ fontSize: '16px' }}>credit_card</span>
                    فيزا تنتهي بـ 4242
                  </span>
                </div>
                <div className="drawer-detail-row">
                  <span className="detail-label">الحالة</span>
                  <span className={`status-badge-pill ${
                    selectedOrder.status === 'delivered' ? 'badge-available' :
                    selectedOrder.status === 'shipped' ? 'badge-low-stock' : 'badge-out-of-stock'
                  }`} style={{ fontSize: '10px' }}>
                    {selectedOrder.status === 'new' ? 'جديد' :
                     selectedOrder.status === 'processing' ? 'قيد التنفيذ' :
                     selectedOrder.status === 'shipped' ? 'تم الشحن' : 'تم التوصيل'}
                  </span>
                </div>
              </div>

              {/* Purchased Items List */}
              <h5 className="font-label-md text-on-surface" style={{ borderBottom: '1px solid rgba(208, 197, 175, 0.25)', paddingBottom: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: 'bold' }}>
                المنتجات المشتراة
              </h5>
              <div className="drawer-items-list">
                {selectedOrder.items.map((item, index) => (
                  <div className="drawer-item-card" key={index}>
                    <div className="item-img-frame">
                      <img src={item.imageUrl} alt={item.name} />
                    </div>
                    <div className="item-details">
                      <div>
                        <p className="item-name">{item.name}</p>
                        <p className="item-meta">{item.meta}</p>
                      </div>
                      <p className="item-price">{item.price}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Shipping Address Information */}
              <h5 className="font-label-md text-on-surface" style={{ borderBottom: '1px solid rgba(208, 197, 175, 0.25)', paddingBottom: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: 'bold' }}>
                معلومات الشحن
              </h5>
              <div className="drawer-address-block" style={{ marginBottom: '24px' }}>
                <p className="address-name">{selectedOrder.client}</p>
                <p style={{ margin: '4px 0' }}>{selectedOrder.address}</p>
                <p style={{ margin: '4px 0' }} dir="ltr">{selectedOrder.phone}</p>
              </div>

              {/* Order Invoice Totals */}
              <div className="drawer-totals-block">
                <div className="totals-row">
                  <span>المجموع الفرعي</span>
                  <span>{selectedOrder.total}</span>
                </div>
                <div className="totals-row">
                  <span>الشحن</span>
                  <span style={{ color: '#065f46', fontWeight: '600' }}>مجاني</span>
                </div>
                <div className="totals-row grand-total">
                  <span>الإجمالي</span>
                  <span className="total-val">{selectedOrder.total}</span>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="drawer-footer" style={{ borderTop: '1px solid rgba(208, 197, 175, 0.25)' }}>
          <button className="cancel-btn" onClick={() => alert('تحميل وطباعة الفاتورة الفاخرة...')}>
            طباعة الفاتورة
          </button>
          <button className="submit-btn" onClick={() => setIsDrawerOpen(false)}>
            إغلاق التفاصيل
          </button>
        </div>
      </div>
    </AdminLayout>
  )
}
