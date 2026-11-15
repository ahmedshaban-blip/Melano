export function OrderTrackerActions({ canReorder, isReordering, onReorder, supportPhone, whatsappMessage }) {
  return (
    <div className="order-tracker-actions">
      <button
        type="button"
        className="button button--primary order-tracker-actions__reorder"
        onClick={onReorder}
        disabled={isReordering || !canReorder}
      >
        <span className="material-symbols-outlined">autorenew</span>
        <span>{isReordering ? 'جاري الإضافة...' : 'إعادة طلب الشحنة بنقرة واحدة'}</span>
      </button>

      {supportPhone && (
        <a
          href={`https://wa.me/${supportPhone}?text=${whatsappMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="button button--outline order-tracker-actions__support"
        >
          <img src="/whatsapp.png" alt="واتساب" className="order-tracker-actions__icon" />
          <span>تحتاج مساعدة؟ تواصل معنا</span>
        </a>
      )}
    </div>
  )
}