import { AvailabilityRequestsControls } from './AvailabilityRequestsControls.jsx'
import { AvailabilityRequestRow } from './AvailabilityRequestRow.jsx'

export function AvailabilityRequestsTab({
  requestStatus,
  setRequestStatus,
  requestError,
  requests,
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
    <section className="table-controls-wrapper search-insights-table">
      <AvailabilityRequestsControls requestStatus={requestStatus} setRequestStatus={setRequestStatus} />

      {requestError ? <p className="search-insights-state search-insights-state--error">{requestError}</p> : null}

      <div className="table-responsive">
        <table className="admin-data-table">
          <thead>
            <tr>
              <th>عبارة البحث</th>
              <th>رقم التواصل</th>
              <th>التاريخ</th>
              <th>الحالة</th>
              <th>المنتج المرتبط</th>
              <th>إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <AvailabilityRequestRow
                key={request.id}
                request={request}
                copiedRequestId={copiedRequestId}
                handleCopyPhone={handleCopyPhone}
                tableProductSearches={tableProductSearches}
                setTableProductSearches={setTableProductSearches}
                linkedProductIds={linkedProductIds}
                setLinkedProductIds={setLinkedProductIds}
                products={products}
                openUpdateModal={openUpdateModal}
              />
            ))}
            {requests.length === 0 ? <tr><td colSpan="6" className="search-insights-empty">لا توجد طلبات بهذه الحالة.</td></tr> : null}
          </tbody>
        </table>
      </div>
    </section>
  )
}
