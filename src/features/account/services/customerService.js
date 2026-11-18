/**
 * Customer profile persistence against the `customers` table.
 *
 * Split into focused modules — the row mapper, the reads, the profile
 * get-or-create flow, and the writes — while this file stays the stable entry
 * point every importer already resolves as `../services/customerService.js`.
 *
 * @module services/customerService
 */
export { customerFromRow } from './customerMapper.js'
export { fetchCustomerById, customerRows } from './customerQueries.js'
export { getOrCreateCustomerProfile } from './customerProfile.js'
export { createCustomer, deleteCustomer, updateCustomerProfile } from './customerWrites.js'
export { createAdminUser } from './customerAdminWrites.js'
