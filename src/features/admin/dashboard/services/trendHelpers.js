function percentageChange(currentValue, previousValue) {
    if (currentValue === 0 && previousValue === 0) {
        return 0
    }

    if (previousValue === 0) {
        return 100
    }

    return ((currentValue - previousValue) / previousValue) * 100
}

export function trendSummary(currentValue, previousValue) {
    const change = percentageChange(currentValue, previousValue)

    return {
        value: Math.abs(change),
        direction: change > 0 ? 'up' : change < 0 ? 'down' : 'flat',
        currentValue,
        previousValue,
    }
}

export function trendLabel(trend) {
    const sign = trend.direction === 'up' ? '+' : trend.direction === 'down' ? '-' : ''
    return `${sign}${trend.value.toFixed(1)}%`
}