import { Link } from 'react-router-dom'

export function AvailabilityRequestDrawer({
  query,
  requestPhone,
  hasConsented,
  requestError,
  isRequestSubmitting,
  onClose,
  onSubmit,
  onRequestPhoneChange,
  onConsentChange,
}) {
  return (
    <div className="product-drawer-overlay show" onClick={onClose}>
      <section className="product-drawer-container show" onClick={(event) => event.stopPropagation()} aria-label="طلب إبلاغ عند التوفر">
        <div className="drawer-header"><h3>أبلغيني عند التوفر</h3><button className="close-btn" type="button" onClick={onClose}><span className="material-symbols-outlined" aria-hidden="true">close</span></button></div>
        <form className="drawer-body drawer-form" onSubmit={onSubmit}>
          <p>سنتواصل معكِ عند توفر « {query} ».</p>
          <div className="form-group"><label htmlFor="availability-phone">رقم واتساب أو الهاتف</label><input id="availability-phone" className="form-input" type="tel" inputMode="tel" dir="ltr" placeholder="01012345678" value={requestPhone} onChange={(event) => onRequestPhoneChange(event.target.value)} required /></div>
          <label className="signup-terms" htmlFor="availability-consent"><input id="availability-consent" type="checkbox" checked={hasConsented} onChange={(event) => onConsentChange(event.target.checked)} required /><span>أوافق على استخدام رقم هاتفي للتواصل معي عند توفر المنتج الذي بحثت عنه. <Link to="/privacy-policy">سياسة الخصوصية</Link></span></label>
          {requestError ? <p className="auth-form-message auth-form-message--error" role="alert">{requestError}</p> : null}
          <div className="drawer-footer"><button className="cancel-btn" type="button" onClick={onClose}>إلغاء</button><button className="submit-btn" type="submit" disabled={isRequestSubmitting}>{isRequestSubmitting ? 'جارٍ التسجيل...' : 'تسجيل الطلب'}</button></div>
        </form>
      </section>
    </div>
  )
}
