import { formatCurrency } from '../../../catalog/index.js'
import { dashboardTables } from './dashboardTables.js'
import { filterOrdersAndCustomersByPeriod } from './dateHelpers.js'
import { metricSummary } from './dashboardMetrics.js'

function createStyledSheet(XLSX, title, data, headers, fields) {
    const formattedDate = new Intl.DateTimeFormat('ar-EG', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date());

    const aoa = [
        [title],
        [`تاريخ التصدير: ${formattedDate}`],
        [] // empty row
    ];

    aoa.push(headers);

    data.forEach(item => {
        const row = fields.map(field => {
            const val = item[field];
            return val !== undefined && val !== null ? val : '-';
        });
        aoa.push(row);
    });

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws['!dir'] = 'rtl';

    // Auto-fit column widths
    const colWidths = [];
    aoa.forEach((row, rIdx) => {
        row.forEach((val, cIdx) => {
            const valStr = String(val || '');
            let len = valStr.length;
            // Ignore title rows when calculating column widths
            if (rIdx < 3) {
                len = 10;
            }
            const wch = Math.max(len + 4, 12);
            if (!colWidths[cIdx] || colWidths[cIdx] < wch) {
                colWidths[cIdx] = wch;
            }
        });
    });

    ws['!cols'] = colWidths.map(w => ({ wch: w }));
    return ws;
}

function buildOverviewSheetRows(metrics) {
    return [
        { 'المقياس': 'إجمالي المبيعات', 'القيمة': `${formatCurrency(metrics.totalSales)}`, 'الوصف': 'مجموع قيم الطلبات الناجحة بالفترة المحددة' },
        { 'المقياس': 'إجمالي الطلبات', 'القيمة': `${metrics.totalOrders} طلب`, 'الوصف': 'عدد الطلبات المسجلة بالفترة المحددة' },
        { 'المقياس': 'إجمالي العملاء الجدد', 'القيمة': `${metrics.totalCustomers} عميل`, 'الوصف': 'العملاء المسجلين بالفترة المحددة' },
        { 'المقياس': 'المنتج الأكثر مبيعاً', 'القيمة': metrics.bestSellerName, 'الوصف': metrics.bestSellerFooter },
        { 'المقياس': 'المنتجات النشطة حالياً', 'القيمة': `${metrics.activeProducts} منتج`, 'الوصف': 'حالة المتجر الحالية' },
        { 'المقياس': 'قيمة المخزون الحالي', 'القيمة': `${formatCurrency(metrics.inventoryValue)}`, 'الوصف': 'إجمالي سعر الكميات المتوفرة بالمخازن' }
    ]
}

function buildOrdersSheetRows(orders) {
    return orders.map(order => ({
        'رقم الطلب': order.order_number || order.id.slice(0, 8),
        'العميل': order.customers?.full_name || 'غير معروف',
        'قيمة الطلب': `${formatCurrency(Number(order.total_amount))}`,
        'حالة الطلب': order.status === 'new' ? 'جديد' : order.status === 'processing' ? 'قيد التحضير' : order.status === 'completed' ? 'مكتمل' : order.status === 'cancelled' ? 'ملغي' : order.status,
        'تاريخ الطلب': new Date(order.placed_at).toLocaleDateString('ar-EG')
    }))
}

function buildCustomersSheetRows(customers) {
    return customers.map(cust => ({
        'الاسم بالكامل': cust.full_name,
        'البريد الإلكتروني': cust.email || '-',
        'رقم الهاتف': cust.phone || '-',
        'تاريخ التسجيل': new Date(cust.created_at).toLocaleDateString('ar-EG')
    }))
}

function buildStockAlertSheetRows(products) {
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

function buildExportFilename(period, customStart, customEnd) {
    let filename = `تقرير_لوحة_التحكم_${period}`
    if (period === 'custom' && customStart) {
        filename += `_من_${customStart}_إلى_${customEnd || 'اليوم'}`
    }
    return `${filename}.xlsx`
}

export async function exportDashboardToExcel(period = 'all', customStart = null, customEnd = null) {
    const XLSX = await import('xlsx')
    const tables = await dashboardTables()

    const { orders: filteredOrders, customers: filteredCustomers } = filterOrdersAndCustomersByPeriod(tables, period, customStart, customEnd)

    // Compute metrics for overview sheet
    const metrics = metricSummary({ ...tables, orders: filteredOrders, customers: filteredCustomers }, period, customStart, customEnd)

    const wb = XLSX.utils.book_new()
    
    // Overview Sheet
    const wsOverview = createStyledSheet(
        XLSX,
        'ميلانو لمستحضرات التجميل الفاخرة - نظرة عامة على الأداء',
        buildOverviewSheetRows(metrics),
        ['المقياس', 'القيمة', 'الوصف'],
        ['المقياس', 'القيمة', 'الوصف']
    )
    XLSX.utils.book_append_sheet(wb, wsOverview, 'نظرة عامة')

    // Orders Sheet
    const wsOrders = createStyledSheet(
        XLSX,
        'ميلانو لمستحضرات التجميل الفاخرة - سجل طلبات العملاء',
        buildOrdersSheetRows(filteredOrders),
        ['رقم الطلب', 'العميل', 'قيمة الطلب', 'حالة الطلب', 'تاريخ الطلب'],
        ['رقم الطلب', 'العميل', 'قيمة الطلب', 'حالة الطلب', 'تاريخ الطلب']
    )
    XLSX.utils.book_append_sheet(wb, wsOrders, 'سجل الطلبات')

    // Customers Sheet
    const wsCustomers = createStyledSheet(
        XLSX,
        'ميلانو لمستحضرات التجميل الفاخرة - دليل العملاء المسجلين',
        buildCustomersSheetRows(filteredCustomers),
        ['الاسم بالكامل', 'البريد الإلكتروني', 'رقم الهاتف', 'تاريخ التسجيل'],
        ['الاسم بالكامل', 'البريد الإلكتروني', 'رقم الهاتف', 'تاريخ التسجيل']
    )
    XLSX.utils.book_append_sheet(wb, wsCustomers, 'قائمة العملاء')

    // Stock Alerts Sheet
    const wsStockAlerts = createStyledSheet(
        XLSX,
        'ميلانو لمستحضرات التجميل الفاخرة - تنبيهات المخزون المنخفض والنفاد',
        buildStockAlertSheetRows(tables.products),
        ['اسم المنتج', 'العلامة التجارية', 'الفئة', 'الكمية المتبقية', 'قيمة المخزون المتبقي', 'الحالة'],
        ['اسم المنتج', 'العلامة التجارية', 'الفئة', 'الكمية المتبقية', 'قيمة المخزون المتبقي', 'الحالة']
    )
    XLSX.utils.book_append_sheet(wb, wsStockAlerts, 'تنبيهات المخزون')

    // Set Right-To-Left view options
    if (!wb.Workbook) wb.Workbook = {}
    if (!wb.Workbook.Views) wb.Workbook.Views = [{}]
    wb.Workbook.Views[0].RTL = true

    // Write file and trigger download
    const filename = buildExportFilename(period, customStart, customEnd)

    XLSX.writeFile(wb, filename)
}
