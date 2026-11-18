export function AvailabilityRequestsControls({ requestStatus, setRequestStatus }) {
  return (
    <div className="controls-bar">
      <div>
        <h3>طلبات الإبلاغ عند التوفر</h3>
        <p>تظهر الطلبات الجديدة أولاً. يمكنكِ التواصل عبر واتساب أو الاتصال الهاتفي ثم تحديث الحالة.</p>
      </div>
      <label className="search-insights-filter">
        <span>الحالة</span>
        <select value={requestStatus} onChange={(event) => setRequestStatus(event.target.value)}>
          <option value="new">جديد</option>
          <option value="contacted">تم التواصل</option>
          <option value="available">تم التوفير</option>
          <option value="closed">مغلق</option>
          <option value="all">الكل</option>
        </select>
      </label>
    </div>
  )
}
