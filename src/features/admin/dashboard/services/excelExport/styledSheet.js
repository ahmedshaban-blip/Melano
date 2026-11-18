// Builds one styled RTL worksheet with an auto-fitted column width list.
export function createStyledSheet(XLSX, title, data, headers, fields) {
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
