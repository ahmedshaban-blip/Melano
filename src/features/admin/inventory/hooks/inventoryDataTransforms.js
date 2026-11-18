/**
 * Inventory admin transforms.
 *
 * Split into focused modules — constants, filter/sort/pagination, metrics,
 * price display, confirm builders, and Excel export — while this file stays the
 * stable entry point every importer already resolves.
 *
 * @module hooks/inventoryDataTransforms
 */
export {
  INVENTORY_ITEMS_PER_PAGE,
  INVENTORY_LOAD_ERROR_MESSAGE,
} from './inventoryDataConstants.js'
export {
  createFilterParams,
  didFilterParamsChange,
  filterProducts,
  sortProducts,
  paginateProducts,
} from './inventoryFilterTransforms.js'
export {
  getInventoryMetrics,
  getInventoryOptions,
  getProductIds,
} from './inventoryMetricsTransforms.js'
export {
  getOriginalPriceDisplay,
  getPreviousDiscountPriceDisplay,
  getInventoryLoadErrorMessage,
} from './inventoryPriceDisplay.js'
export {
  createInitialConfirmModalState,
  buildDeleteProductConfirm,
  buildResetDiscountConfirm,
  buildReapplyDiscountConfirm,
  buildClearBulkDiscountsConfirm,
} from './inventoryConfirmTransforms.js'
export {
  formatInventoryExportTimestamp,
  getInventoryExportColumnWidths,
} from './inventoryExportFormat.js'
export { buildInventoryExportRows } from './inventoryExportTransforms.js'
