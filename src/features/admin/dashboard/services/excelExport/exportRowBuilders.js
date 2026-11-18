import { formatCurrency } from '../../../../catalog/index.js'

export function buildOverviewSheetRows(metrics) {
    return [
        { 'المقياس': 'إجمالي المبيعات', 'القيمة': `${formatCurrency(metrics.totalSales)}`, 'الوصف': 'مجموع قيم الطلبات الناجحة بالفترة المحددة' },
        { 'المقياس': 'إجمالي الطلبات', 'القيمة': `${metrics.totalOrders} طلب`, 'الوصف': 'عدد الطلبات المسجلة بالفترة المحددة' },
        { 'المقياس': 'إجمالي العملاء الجدد', 'القيمة': `${metrics.totalCustomers} عميل`, 'الوصف': 'العملاء المسجلين بالفترة المحددة' },
        { 'المقياس': 'المنتج الأكثر مبيعاً', 'القيمة': metrics.bestSellerName, 'الوصف': metrics.bestSellerFooter },
        { 'المقياس': 'المنتجات النشطة حالياً', 'القيمة': `${metrics.activeProducts} منتج`, 'الوصف': 'حالة المتجر الحالية' },
        { 'المقياس': 'قيمة المخزون الحالي', 'القيمة': `${formatCurrency(metrics.inventoryValue)}`, 'الوصف': 'إجمالي سعر الكميات المتوفرة بالمخازن' }
    ]
}

export function buildOrdersSheetRows(orders) {
    return orders.map(order => ({
        'رقم الطلب': order.order_number || order.id.slice(0, 8),
        'العميل': order.customers?.full_name || 'غير معروف',
        'قيمة الطلب': `${formatCurrency(Number(order.total_amount))}`,
        'حالة الطلب': order.status === 'new' ? 'جديد' : order.status === 'processing' ? 'قيد التحضير' : order.status === 'completed' ? 'مكتمل' : order.status === 'cancelled' ? 'ملغي' : order.status,
        'تاريخ الطلب': new Date(order.placed_at).toLocaleDateString('ar-EG')
    }))
}

export function buildCustomersSheetRows(customers) {
    return customers.map(cust => ({
        'الاسم بالكامل': cust.full_name,
        'البريد الإلكتروني': cust.email || '-',
        'رقم الهاتف': cust.phone || '-',
        'تاريخ التسجيل': new Date(cust.created_at).toLocaleDateString('ar-EG')
    }))
}

export function buildStockAlertSheetRows(products) {
    return products
        .filter(prod => (prod.quantity ?? 0) <= 10)
        .map(prod => ({
            'اسم المنتج': prod.title,
            'العلامة التجارية': prod.brand || '-',
            'الفئة': prod.category || '-',
            'الكمية المتبقية': `${prod.quantity} قطعة`,
            'قيمة المخزون المتبقي': `${formatCurrency(Number(prod.price) * prod.quantity)}`,
            'الحالة': prod.quantity === 0 ? 'نفد من المخزون' : 'مخزون منخفض'
        }))
}
