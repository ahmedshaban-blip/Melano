import { formatSearchDate } from '../utils/formatSearchDate.js'
import { AvailabilityRequestStatusCell } from './AvailabilityRequestStatusCell.jsx'
import { AvailabilityRequestProductCell } from './AvailabilityRequestProductCell.jsx'
import { AvailabilityRequestActions } from './AvailabilityRequestActions.jsx'

export function AvailabilityRequestRow({
  request,
  copiedRequestId,
  handleCopyPhone,
  tableProductSearches,
  setTableProductSearches,
  linkedProductIds,
  setLinkedProductIds,
  products,
  openUpdateModal,
}) {
  return (
    <tr>
      <td data-label="__identity">
        <strong className="search-insights-query">{request.search_query}</strong>
        {request.internal_notes ? (
          <div className="request-notes-bubble">
            <span className="material-symbols-outlined" aria-hidden="true">notes</span>
            <span>{request.internal_notes}</span>
          </div>
        ) : null}
      </td>
      <td data-label="رقم التواصل">
        <div className="phone-cell" dir="ltr">
          <span className="material-symbols-outlined" style={{ fontSize: '1rem', color: 'var(--color-outline)' }} aria-hidden="true">phone</span>
          <span>{request.contact_phone}</span>
          <button
            type="button"
            className={`phone-copy-btn ${copiedRequestId === request.id ? 'copied' : ''}`}
            title="نسخ الرقم"
            onClick={() => handleCopyPhone(request.id, request.contact_phone)}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              {copiedRequestId === request.id ? 'done' : 'content_copy'}
            </span>
          </button>
        </div>
      </td>
      <td data-label="التاريخ">{formatSearchDate(request.created_at)}</td>
      <AvailabilityRequestStatusCell request={request} openUpdateModal={openUpdateModal} />
      <AvailabilityRequestProductCell
        request={request}
        tableProductSearches={tableProductSearches}
        setTableProductSearches={setTableProductSearches}
        linkedProductIds={linkedProductIds}
        setLinkedProductIds={setLinkedProductIds}
        products={products}
      />
      <AvailabilityRequestActions request={request} openUpdateModal={openUpdateModal} />
    </tr>
  )
}
