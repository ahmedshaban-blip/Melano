/**
 * Product-availability request persistence, status mapping, and realtime.
 *
 * Split into focused modules — status helpers, queries, mutations, and the
 * realtime channel — while this file stays the stable entry point every
 * importer already resolves as `services/productAvailabilityService.js`.
 *
 * @module services/productAvailabilityService
 */
export { normalizeEgyptianPhone } from '../utils/phoneNumbers.js'
export {
    AVAILABILITY_STATUS_MAP,
    AVAILABILITY_STATUS_REVERSE_MAP,
    getStatusArabicLabel,
    normalizeStatusEnum,
} from './availabilityStatus.js'
export {
    fetchAvailabilityRequests,
    fetchCustomerPhone,
    fetchNewAvailabilityRequestCount,
    submitAvailabilityRequest,
} from './availabilityRequestQueries.js'
export { updateAvailabilityRequest } from './availabilityRequestMutations.js'
export {
    removeAvailabilityRequestChannel,
    subscribeToAvailabilityRequests,
} from './availabilityRequestRealtime.js'
