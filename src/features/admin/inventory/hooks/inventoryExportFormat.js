export function formatInventoryExportTimestamp(exportedAt = new Date()) {
  return new Intl.DateTimeFormat('ar-EG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(exportedAt)
}

export function getInventoryExportColumnWidths(rows) {
  const colWidths = []

  rows.forEach((row, rIdx) => {
    row.forEach((val, cIdx) => {
      const valStr = String(val || '')
      let len = valStr.length
      if (rIdx < 3) len = 10
      const wch = Math.max(len + 4, 12)
      if (!colWidths[cIdx] || colWidths[cIdx] < wch) {
        colWidths[cIdx] = wch
      }
    })
  })

  return colWidths.map(w => ({ wch: w }))
}
