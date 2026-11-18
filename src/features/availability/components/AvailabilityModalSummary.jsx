import { AVAILABILITY_STATUS_MAP } from '../services/productAvailabilityService.js'

export function AvailabilityModalSummary({ request }) {
  return (
    <div className="availability-modal-summary-card">
      <div className="availability-modal-summary-row">
        <span>عبارة البحث المطلوبة:</span>
        <strong>{request.search_query}</strong>
      </div>
      <div className="availability-modal-summary-row">
        <span>الحالة الحالية:</span>
        <span className={`status-badge status-badge--${request.status}`}>
          {AVAILABILITY_STATUS_MAP[request.status] || request.status}
        </span>
      </div>
    </div>
  )
}
