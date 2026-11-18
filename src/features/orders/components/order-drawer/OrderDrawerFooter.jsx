export function OrderDrawerFooter({ whatsappUrl, onCopy, onClose }) {
  return (
    <div className="drawer-footer" style={{ borderTop: '1px solid rgba(210, 121, 175, 0.25)' }}>
      <div className="footer-actions-row">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="cancel-btn whatsapp-btn"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>chat</span>
          مراسلة واتساب
        </a>
        <button
          className="cancel-btn copy-btn"
          onClick={onCopy}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>content_copy</span>
          نسخ التفاصيل
        </button>
      </div>
      <button className="submit-btn close-btn" onClick={onClose}>
        إغلاق
      </button>
    </div>
  )
}
