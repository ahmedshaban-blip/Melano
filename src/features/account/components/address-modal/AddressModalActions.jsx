export function AddressModalActions({ onClose }) {
    return (
        <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-3)' }}>
            <button type="submit" className="button button--primary" style={{ flex: 1, minHeight: '48px' }}>
                حفظ العنوان
            </button>
            <button type="button" className="button button--outline" onClick={onClose} style={{ flex: 1, minHeight: '48px', border: '1px solid var(--color-outline)', background: 'transparent', color: 'var(--color-on-surface)' }}>
                إلغاء
            </button>
        </div>
    )
}
