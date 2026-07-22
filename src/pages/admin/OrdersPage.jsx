import { useEffect, useState } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import {
    orderFromRow,
    orderRows,
    orderStatusLabels,
    updateOrderStatus,
} from '../../services/orderService.js'
import { formatCurrency } from '../../services/productService.js'
import * as XLSX from 'xlsx'

function statusBadgeClass(status) {
    if (status === 'delivered') {
        return 'badge-available'
    }

    if (status === 'shipped') {
        return 'badge-low-stock'
    }

    return 'badge-out-of-stock'
}

export default function OrdersPage() {
    const [orders, setOrders] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedOrder, setSelectedOrder] = useState(null)
    const [isDrawerOpen, setIsDrawerOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    const [isExporting, setIsExporting] = useState(false)

    const totalOrders = orders.length
    const pendingOrders = orders.filter((order) => order.status === 'new' || order.status === 'processing').length
    const shippedOrders = orders.filter((order) => order.status === 'shipped').length
    const completedOrders = orders.filter((order) => order.status === 'delivered').length

    const filteredOrders = orders.filter((order) => {
        const term = searchTerm.toLowerCase()
        return (
            order.id.toLowerCase().includes(term) ||
            order.client.toLowerCase().includes(term) ||
            order.status.toLowerCase().includes(term)
        )
    })

    useEffect(() => {
        let isMounted = true

        async function loadOrders() {
            try {
                const supabaseOrders = await orderRows()

                if (isMounted) {
                    setOrders(supabaseOrders.map(orderFromRow))
                }
            } catch (ordersLoadError) {
                if (isMounted) {
                    setErrorMessage(ordersLoadError.message || 'تعذر تحميل الطلبات من قاعدة البيانات.')
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false)
                }
            }
        }

        loadOrders()

        return () => {
            isMounted = false
        }
    }, [])

    const statusChanged = async (orderId, status) => {
        setErrorMessage('')
        const previousOrders = orders
        const updatedOrders = orders.map((order) => (order.rowId === orderId ? { ...order, status } : order))
        setOrders(updatedOrders)

        if (selectedOrder?.rowId === orderId) {
            setSelectedOrder({ ...selectedOrder, status })
        }

        try {
            await updateOrderStatus(orderId, status)
        } catch (statusError) {
            setOrders(previousOrders)
            if (selectedOrder?.rowId === orderId) {
                const originalOrder = previousOrders.find((o) => o.rowId === orderId)
                setSelectedOrder(originalOrder || selectedOrder)
            }
            setErrorMessage(statusError.message || 'تعذر تحديث حالة الطلب.')
        }
    }

    const handleExport = () => {
        setIsExporting(true)
        try {
            const formattedDate = new Intl.DateTimeFormat('ar-EG', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
            }).format(new Date())

            const aoa = [
                ['ميلانو لمستحضرات التجميل الفاخرة - تقرير سجل الطلبات التفصيلي'],
                [`تاريخ التصدير: ${formattedDate}`],
                [] // empty spacer row
            ]

            // Columns Headers
            const headers = [
                'رقم الطلب',
                'تاريخ الطلب',
                'اسم العميل',
                'رقم الهاتف',
                'عنوان الشحن بالكامل',
                'المنتجات المطلوبة',
                'المجموع الفرعي',
                'رسوم الشحن',
                'إجمالي الطلب الكلي',
                'حالة الطلب'
            ]
            aoa.push(headers)

            // Calculate totals
            let totalSalesAmount = 0

            filteredOrders.forEach((order) => {
                const totalRaw = order.totalRaw || 0
                totalSalesAmount += totalRaw

                // Clean phone and address if structured with pipe |
                let displayPhone = order.phone || '-'
                let displayAddress = order.address || '-'
                if (order.address && order.address.includes('|')) {
                    const parts = order.address.split('|').map(p => p.trim())
                    if (parts.length >= 3) {
                        displayPhone = parts[1]
                        displayAddress = parts[2]
                    }
                }

                // Format products list
                const productsText = order.items && order.items.length > 0
                    ? order.items.map(item => `${item.name} (العدد: ${item.quantity})`).join(' | ')
                    : 'لا توجد منتجات'

                const statusLabel = orderStatusLabels[order.status] || order.status

                aoa.push([
                    `#${order.id}`,
                    order.date,
                    order.client,
                    displayPhone,
                    displayAddress,
                    productsText,
                    order.subtotal,
                    order.shippingFee,
                    order.total,
                    statusLabel
                ])
            })

            // Spacer row before summary
            aoa.push([])

            // Add Summary Rows
            aoa.push([
                'إجمالي عدد الطلبات',
                `${filteredOrders.length} طلب`,
                '',
                '',
                '',
                '',
                '',
                '',
                '',
                ''
            ])
            aoa.push([
                'إجمالي قيمة المبيعات',
                formatCurrency(totalSalesAmount),
                '',
                '',
                '',
                '',
                '',
                '',
                '',
                ''
            ])

            const wb = XLSX.utils.book_new()
            const ws = XLSX.utils.aoa_to_sheet(aoa)

            ws['!dir'] = 'rtl'

            // Auto-fit column widths
            const colWidths = []
            aoa.forEach((row, rIdx) => {
                row.forEach((val, cIdx) => {
                    const valStr = String(val || '')
                    let len = valStr.length
                    // Ignore title/metadata row lengths for column sizing
                    if (rIdx < 3) {
                        len = 10
                    }
                    const wch = Math.max(len + 4, 12)
                    if (!colWidths[cIdx] || colWidths[cIdx] < wch) {
                        colWidths[cIdx] = wch
                    }
                })
            })
            ws['!cols'] = colWidths.map(w => ({ wch: w }))

            XLSX.utils.book_append_sheet(wb, ws, 'سجل الطلبات')

            if (!wb.Workbook) wb.Workbook = {}
            if (!wb.Workbook.Views) wb.Workbook.Views = [{}]
            wb.Workbook.Views[0].RTL = true

            XLSX.writeFile(wb, 'تقرير_الطلبات_ميلانو.xlsx')
        } catch (err) {
            console.error('Error exporting orders:', err)
            alert('حدث خطأ أثناء تصدير الطلبات.')
        } finally {
            setIsExporting(false)
        }
    }

    const detailsDrawerOpened = (order) => {
        setSelectedOrder(order)
        setIsDrawerOpen(true)
    }

    const handleCopyDetails = () => {
        if (!selectedOrder) return

        const parts = selectedOrder.address.split('|').map(p => p.trim())
        const hasParts = parts.length >= 3
        const displayPhone = hasParts ? parts[1] : (selectedOrder.phone || 'غير مسجل')
        const displayAddress = hasParts ? parts[2] : selectedOrder.address

        const itemsText = selectedOrder.items
            .map((item) => `- ${item.name} (العدد: ${item.quantity})`)
            .join('\n')

        const textToCopy = `طلب رقم: #${selectedOrder.id}
العميل: ${selectedOrder.client}
الهاتف: ${displayPhone}
العنوان: ${displayAddress}
المنتجات:
${itemsText}
المجموع الفرعي: ${selectedOrder.subtotal}
الشحن: ${selectedOrder.shippingFee}
الإجمالي: ${selectedOrder.total}`

        navigator.clipboard.writeText(textToCopy)
            .then(() => alert('تم نسخ تفاصيل الطلب بنجاح!'))
            .catch((err) => console.error('Failed to copy details: ', err))
    }

    let whatsappUrl = '#'
    if (selectedOrder) {
        const parts = selectedOrder.address.split('|').map(p => p.trim())
        const hasParts = parts.length >= 3
        const phoneNumber = hasParts ? parts[1] : (selectedOrder.phone || '')
        const cleanPhone = phoneNumber.replace(/[^\d]/g, '')
        let whatsappPhone = cleanPhone
        if (cleanPhone.startsWith('01') && cleanPhone.length === 11) {
            whatsappPhone = '20' + cleanPhone.substring(1)
        }
        const message = `السلام عليكم أستاذ(ة) ${selectedOrder.client}، بخصوص طلبكم رقم #${selectedOrder.id} من ميلانو لمستحضرات التجميل`
        whatsappUrl = `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(message)}`
    }

    return (
        <AdminLayout>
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
                            onChange={(event) => setSearchTerm(event.target.value)}
                        />
                    </div>
                    <button className="export-btn" onClick={handleExport} disabled={isExporting}>
                        <span className="material-symbols-outlined" style={{ verticalAlign: 'middle', marginLeft: '6px' }}>download</span>
                        {isExporting ? 'جاري التصدير...' : 'تصدير Excel'}
                    </button>
                </div>
            </header>

            {errorMessage ? (
                <div className="luxury-dashboard-card" style={{ marginBottom: '24px', color: 'var(--color-error)', padding: '16px' }}>
                    {errorMessage}
                </div>
            ) : null}

            <section className="metrics-grid-container">
                <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
                    <div className="icon-wrapper orders-icon" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(107, 92, 79, 0.15)', color: 'var(--color-secondary)' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>shopping_basket</span>
                    </div>
                    <div>
                        <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>إجمالي الطلبات</p>
                        <p className="card-value" style={{ fontSize: '24px' }}>{isLoading ? '...' : totalOrders.toLocaleString()}</p>
                    </div>
                </div>
                <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
                    <div className="icon-wrapper sales-icon" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(212, 175, 55, 0.15)', color: 'var(--color-primary)' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>pending_actions</span>
                    </div>
                    <div>
                        <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>قيد التنفيذ</p>
                        <p className="card-value" style={{ fontSize: '24px' }}>{isLoading ? '...' : pendingOrders}</p>
                    </div>
                </div>
                <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
                    <div className="icon-wrapper customers-icon" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--admin-color-tertiary-container)', color: 'var(--admin-color-tertiary)' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>local_shipping</span>
                    </div>
                    <div>
                        <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>في الطريق</p>
                        <p className="card-value" style={{ fontSize: '24px' }}>{isLoading ? '...' : shippedOrders}</p>
                    </div>
                </div>
                <div className="luxury-dashboard-card" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '20px' }}>
                    <div className="icon-wrapper" style={{ width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#d1fae5', color: '#065f46' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>check_circle</span>
                    </div>
                    <div>
                        <p className="card-title" style={{ fontSize: '12px', marginBottom: '4px' }}>مكتملة</p>
                        <p className="card-value" style={{ fontSize: '24px' }}>{isLoading ? '...' : completedOrders.toLocaleString()}</p>
                    </div>
                </div>
            </section>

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
                            {isLoading ? (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: 'rgba(77, 70, 53, 0.5)' }}>
                                        جاري تحميل الطلبات من قاعدة البيانات...
                                    </td>
                                </tr>
                            ) : filteredOrders.length > 0 ? (
                                filteredOrders.map((order) => (
                                    <tr key={order.rowId}>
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
                                                onChange={(event) => statusChanged(order.rowId, event.target.value)}
                                            >
                                                {Object.entries(orderStatusLabels).map(([status, label]) => (
                                                    <option key={status} value={status}>{label}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td>
                                            <div className="action-icons-wrapper">
                                                <button className="edit-btn" onClick={() => detailsDrawerOpened(order)} style={{ fontSize: '13px', fontWeight: '600', textDecoration: 'underline' }}>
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

                <div className="pagination-bar">
                    <p className="pagination-info">عرض 1 إلى {filteredOrders.length} من {totalOrders} طلباً</p>
                    <div className="pagination-controls">
                        <button className="page-btn" disabled>السابق</button>
                        <button className="page-btn active-page">1</button>
                        <button className="page-btn" disabled>التالي</button>
                    </div>
                </div>
            </section>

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
                                    <span className="detail-label">الحالة</span>
                                    <span className={`status-badge-pill ${statusBadgeClass(selectedOrder.status)}`} style={{ fontSize: '10px' }}>
                                        {orderStatusLabels[selectedOrder.status]}
                                    </span>
                                </div>
                            </div>

                            <h5 className="font-label-md text-on-surface" style={{ borderBottom: '1px solid rgba(208, 197, 175, 0.25)', paddingBottom: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: 'bold' }}>
                                المنتجات المشتراة
                            </h5>
                            <div className="drawer-items-list">
                                {selectedOrder.items.map((orderItem) => (
                                    <div className="drawer-item-card" key={`${selectedOrder.rowId}-${orderItem.name}`}>
                                        <div className="item-img-frame">
                                            <img src={orderItem.imageUrl} alt={orderItem.name} />
                                        </div>
                                        <div className="item-details">
                                            <div>
                                                <p className="item-name">{orderItem.name}</p>
                                                <p className="item-meta">{orderItem.meta}</p>
                                            </div>
                                            <p className="item-price">{orderItem.price}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <h5 className="font-label-md text-on-surface" style={{ borderBottom: '1px solid rgba(208, 197, 175, 0.25)', paddingBottom: '8px', marginBottom: '16px', fontSize: '14px', fontWeight: 'bold' }}>
                                معلومات الشحن
                            </h5>
                            {(() => {
                                const parts = selectedOrder.address.split('|').map(p => p.trim());
                                const hasParts = parts.length >= 3;
                                return (
                                    <div className="drawer-address-block" style={{ marginBottom: '24px' }}>
                                        <p className="address-name">{hasParts ? parts[0] : selectedOrder.client}</p>
                                        <p style={{ margin: '4px 0' }}>{hasParts ? parts[2] : selectedOrder.address}</p>
                                        <p style={{ margin: '4px 0' }} dir="ltr">{hasParts ? parts[1] : (selectedOrder.phone || 'غير مسجل')}</p>
                                    </div>
                                );
                            })()}

                            <div className="drawer-totals-block">
                                <div className="totals-row">
                                    <span>المجموع الفرعي</span>
                                    <span>{selectedOrder.subtotal}</span>
                                </div>
                                <div className="totals-row">
                                    <span>الشحن</span>
                                    <span style={selectedOrder.shippingFee === 'مجاني' ? { color: '#065f46', fontWeight: '600' } : { color: 'var(--color-primary)', fontWeight: '600' }}>
                                        {selectedOrder.shippingFee}
                                    </span>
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
                    <div className="footer-actions-row">
                        <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="cancel-btn whatsapp-btn"
                        >
                            <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>chat</span>
                            مراسلة واتساب
                        </a>
                        <button
                            className="cancel-btn copy-btn"
                            onClick={handleCopyDetails}
                        >
                            <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>content_copy</span>
                            نسخ التفاصيل
                        </button>
                    </div>
                    <button className="submit-btn close-btn" onClick={() => setIsDrawerOpen(false)}>
                        إغلاق
                    </button>
                </div>
            </div>
        </AdminLayout>
    )
}
