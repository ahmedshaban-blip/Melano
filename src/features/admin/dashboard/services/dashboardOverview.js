import { dashboardProductFromRow } from '../../../catalog/index.js'
import { dashboardActivities } from './dashboardActivities.js'
import { getChartData } from './dashboardChartData.js'
import { metricSummary } from './dashboardMetrics.js'
import { dashboardTables } from './dashboardTables.js'
import { filterByWindow, getPeriodWindow } from './dateHelpers.js'

export async function dashboardOverview(period = 'all', customStart = null, customEnd = null) {
    const tables = await dashboardTables()
    const activeProducts = tables.products.filter((product) => product.status === 'نشط')

    const periodWindow = getPeriodWindow(period, customStart, customEnd)

    let filteredOrders = tables.orders
    let filteredCustomers = tables.customers
    let filteredOrderItems = tables.orderItems

    if (periodWindow.startDate) {
        const periodTables = filterByWindow(tables, periodWindow)
        filteredOrders = periodTables.orders
        filteredCustomers = periodTables.customers

        const orderIds = new Set(filteredOrders.map(o => o.id))
        filteredOrderItems = tables.orderItems.filter(item => orderIds.has(item.order_id))
    }

    const filteredTables = {
        ...tables,
        orders: filteredOrders,
        customers: filteredCustomers,
        orderItems: filteredOrderItems
    }

    const allActivitiesList = dashboardActivities(tables.orders, tables.products)

    return {
        metrics: metricSummary(filteredTables, period, customStart, customEnd),
        chartData: getChartData(filteredOrders, period, customStart, customEnd),
        activities: allActivitiesList.slice(0, 6),
        allActivities: allActivitiesList,
        spotlightProducts: activeProducts.slice(0, 4).map(dashboardProductFromRow),
    }
}