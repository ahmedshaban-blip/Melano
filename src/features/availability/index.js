export {
  fetchAvailabilityRequests,
  fetchCustomerPhone,
  fetchNewAvailabilityRequestCount,
  removeAvailabilityRequestChannel,
  submitAvailabilityRequest,
  subscribeToAvailabilityRequests,
  updateAvailabilityRequest,
} from './services/productAvailabilityService.js';
export { normalizeEgyptianPhone } from './utils/phoneNumbers.js';
export { AvailabilityRequestsTab } from './components/AvailabilityRequestsTab.jsx';
export { AvailabilityModal } from './components/AvailabilityModal.jsx';
