// Dashboard Excel workbook export. The styled-sheet helper, the per-table row
// builders, and the filename builder are split into ./excelExport/*; this file
// keeps the public `exportDashboardToExcel` entry point and workbook assembly.
import { dashboardTables } from './dashboardTables.js'
import { filterOrdersAndCustomersByPeriod } from './dateHelpers.js'
import { metricSummary } from './dashboardMetrics.js'
import { createStyledSheet } from './excelExport/styledSheet.js'
import {
    buildCustomersSheetRows,
    buildOrdersSheetRows,
    buildOverviewSheetRows,
    buildStockAlertSheetRows,
} from './excelExport/exportRowBuilders.js'
import { buildExportFilename } from './excelExport/exportFilename.js'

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
