export function buildExportFilename(period, customStart, customEnd) {
    let filename = `تقرير_لوحة_التحكم_${period}`
    if (period === 'custom' && customStart) {
        filename += `_من_${customStart}_إلى_${customEnd || 'اليوم'}`
    }
    return `${filename}.xlsx`
}
