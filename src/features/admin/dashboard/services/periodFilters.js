import { getPeriodWindow } from './periodWindow.js'

export function filterByWindow(tables, { startDate, endDate }) {
    if (!startDate) {
        return { orders: tables.orders, customers: tables.customers }
    }

    return {
        orders: tables.orders.filter(order => {
            const date = new Date(order.placed_at)
            return date >= startDate && date <= endDate
        }),
        customers: tables.customers.filter(customer => {
            const date = new Date(customer.created_at)
            return date >= startDate && date <= endDate
        }),
    }
}

export function filterOrdersAndCustomersByPeriod(tables, period, customStart = null, customEnd = null) {
    return filterByWindow(tables, getPeriodWindow(period, customStart, customEnd))
}
