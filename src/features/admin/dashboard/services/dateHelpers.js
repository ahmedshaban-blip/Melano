/**
 * Dashboard period/date helpers.
 *
 * Split into focused modules — the range math, the window math, the row
 * filters, and the local date keys — while this file stays the stable entry
 * point every importer already resolves as `./dateHelpers.js`.
 *
 * @module services/dateHelpers
 */
export { dateDaysAgo, getPeriodRanges, valuesInsidePeriod } from './dateRange.js'
export { getPeriodWindow } from './periodWindow.js'
export { filterByWindow, filterOrdersAndCustomersByPeriod } from './periodFilters.js'
export { getLocalDateKey, getLocalMonthKey } from './dateKeys.js'
