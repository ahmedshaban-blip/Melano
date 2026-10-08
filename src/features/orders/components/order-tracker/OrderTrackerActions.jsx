export function OrderTrackerActions({ canReorder, isReordering, onReorder, supportPhone, whatsappMessage }) {
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.75rem',
        marginBottom: '1.5rem',
        padding: '1rem',
        background: 'var(--color-surface-variant)',
        borderRadius: 'var(--radius-lg)',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <button
        type="button"
        className="button button--primary"
        onClick={onReorder}
        disabled={isReordering || !canReorder}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.6rem 1.25rem',
          borderRadius: 'var(--radius-md)',
        }}
      >
        <span className="material-symbols-outlined">autorenew</span>
        <span>{isReordering ? 'جاري الإضافة...' : 'إعادة طلب الشحنة بنقرة واحدة'}</span>
      </button>

      {supportPhone && (
        <a
          href={`https://wa.me/${supportPhone}?text=${whatsappMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="button button--outline"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.6rem 1rem',
            color: '#25D366',
            borderColor: '#25D366',
            borderRadius: 'var(--radius-md)',
            textDecoration: 'none',
            fontWeight: '600',
          }}
        >
          <img src="/whatsapp.png" alt="واتساب" style={{ width: '20px', height: '20px' }} />
          <span>تحتاج مساعدة؟ تواصل معنا</span>
        </a>
      )}
    </div>
  )
}