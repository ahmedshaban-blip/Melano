/**
 * Strips Arabic diacritics and normalizes alef/hamza variants for search.
 * @param {string} text
 * @returns {string}
 */
export function normalizeArabic(text) {
    if (!text) return ''
    return text
        .replace(/[\u064B-\u0652]/g, '')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ؤ/g, 'و')
        .replace(/ئ/g, 'ي')
        .trim()
}

export function matchSearchField(value, normalizedQuery) {
    const normalizedValue = normalizeArabic(value)
    return normalizedValue.includes(normalizedQuery)
}
