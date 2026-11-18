export const SEARCH_RESULTS_PAGE_SIZE = 12

export function parsePage(value) {
  return /^\d+$/.test(value || '') ? Math.max(1, Number(value)) : 1
}
