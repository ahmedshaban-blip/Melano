import { getLocalDateKey, getLocalMonthKey } from './dateHelpers.js'

export function getChartData(orders, period, customStart = null, customEnd = null) {
    const now = new Date()
    let points = []

    if (period === '7-days') {
        for (let i = 6; i >= 0; i--) {
            const d = new Date()
            d.setDate(now.getDate() - i)
            d.setHours(0, 0, 0, 0)
            const label = d.toLocaleDateString('ar-EG', { weekday: 'long' })
            const shortLabel = d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })
            points.push({
                key: getLocalDateKey(d),
                label: label,
                shortLabel: shortLabel,
                amount: 0,
            })
        }
    } else if (period === '30-days') {
        for (let i = 29; i >= 0; i--) {
            const d = new Date()
            d.setDate(now.getDate() - i)
            d.setHours(0, 0, 0, 0)
            const label = d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })
            points.push({
                key: getLocalDateKey(d),
                label: label,
                shortLabel: label,
                amount: 0,
            })
        }
    } else if (period === 'year') {
        const currentYear = now.getFullYear()
        for (let m = 0; m < 12; m++) {
            const d = new Date(currentYear, m, 1)
            const label = d.toLocaleDateString('ar-EG', { month: 'long' })
            points.push({
                key: getLocalMonthKey(d),
                label: label,
                shortLabel: label,
                amount: 0,
            })
        }
    } else if (period === 'custom' && customStart) {
        const start = new Date(customStart)
        const end = customEnd ? new Date(customEnd) : now
        start.setHours(0, 0, 0, 0)
        end.setHours(23, 59, 59, 999)

        const diffTime = Math.abs(end - start)
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

        if (diffDays <= 31) {
            const temp = new Date(start)
            while (temp <= end) {
                const label = temp.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })
                points.push({
                    key: getLocalDateKey(temp),
                    label: label,
                    shortLabel: label,
                    amount: 0,
                })
                temp.setDate(temp.getDate() + 1)
            }
        } else {
            const temp = new Date(start)
            while (temp <= end) {
                const label = temp.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long' })
                const key = getLocalMonthKey(temp)
                if (!points.some(p => p.key === key)) {
                    points.push({
                        key: key,
                        label: label,
                        shortLabel: label,
                        amount: 0,
                    })
                }
                temp.setMonth(temp.getMonth() + 1)
            }
        }
    } else {
        // 'all' -> Last 6 months or since first order, whichever is older
        let startDate = new Date()
        startDate.setMonth(startDate.getMonth() - 5)
        if (orders.length > 0) {
            const oldestOrderDate = new Date(orders[orders.length - 1].placed_at)
            if (oldestOrderDate < startDate) {
                startDate = oldestOrderDate
            }
        }
        startDate.setDate(1)
        startDate.setHours(0, 0, 0, 0)

        const temp = new Date(startDate)
        while (temp <= now) {
            const label = temp.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long' })
            const key = getLocalMonthKey(temp)
            points.push({
                key: key,
                label: label,
                shortLabel: label,
                amount: 0,
            })
            temp.setMonth(temp.getMonth() + 1)
        }
    }

    // Distribute orders into points
    orders.forEach(order => {
        const orderDate = new Date(order.placed_at)
        const orderAmount = Number(order.total_amount) || 0

        points.forEach(p => {
            const isMatch = (period === '7-days' || period === '30-days' || (period === 'custom' && points.length <= 31))
                ? (p.key === getLocalDateKey(orderDate))
                : (p.key === getLocalMonthKey(orderDate))

            if (isMatch) {
                p.amount += orderAmount
            }
        })
    })

    return points
}