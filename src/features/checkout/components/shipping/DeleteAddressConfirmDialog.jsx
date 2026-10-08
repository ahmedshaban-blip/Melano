export default function DeleteAddressConfirmDialog({ onCancel, onConfirm }) {
  return (
    <div className="order-details-modal" role="dialog" aria-modal="true" aria-labelledby="delete-confirm-title">
      <div className="order-details-modal__backdrop" onClick={onCancel} />
      <section className="order-details-modal__panel" style={{ maxWidth: '400px', padding: '2rem', textAlign: 'center', borderRadius: 'var(--radius-xl)' }}>
        <span className="material-symbols-outlined" style={{ fontSize: '3.5rem', color: '#ba1a1a', marginBottom: '1rem' }}>delete_forever</span>
        <h2 id="delete-confirm-title" style={{ fontSize: 'var(--font-size-headline-sm)', marginBottom: '0.75rem', fontFamily: 'var(--font-heading)' }}>حذف العنوان</h2>
        <p style={{ color: 'var(--color-on-surface-variant)', fontSize: 'var(--font-size-body-md)', marginBottom: '2rem', lineHeight: 1.6 }}>
          هل أنتِ متأكدة من رغبتكِ في حذف هذا العنوان؟ لا يمكن التراجع عن هذا الإجراء بعد إتمامه.
        </p>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <button
            onClick={onConfirm}
            className="button button--primary"
            style={{ flex: 1, minHeight: '48px', background: '#ba1a1a', borderColor: '#ba1a1a', color: '#ffffff' }}
          >
            نعم، احذف
          </button>
          <button
            onClick={onCancel}
            className="button button--outline"
            style={{ flex: 1, minHeight: '48px', border: '1px solid var(--color-outline)', background: 'transparent', color: 'var(--color-on-surface)' }}
          >
            إلغاء
          </button>
        </div>
      </section>
    </div>
  )
}