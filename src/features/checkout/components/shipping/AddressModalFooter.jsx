export function AddressModalFooter({ addressModalForm, setAddressModalForm, editingAddress, onClose }) {
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: 'var(--space-1)' }}>
        <input
          type="checkbox"
          id="addr-default"
          checked={addressModalForm.isDefault}
          onChange={(e) => setAddressModalForm({ ...addressModalForm, isDefault: e.target.checked })}
          disabled={editingAddress?.isDefault}
          style={{ width: '1.25rem', height: '1.25rem', accentColor: 'var(--color-primary)' }}
        />
        <label htmlFor="addr-default" style={{ userSelect: 'none', cursor: 'pointer' }}>تعيين كعنوان شحن افتراضي</label>
      </div>

      <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-3)' }}>
        <button type="submit" className="button button--primary" style={{ flex: 1, minHeight: '48px' }}>
          حفظ العنوان
        </button>
        <button type="button" className="button button--outline" onClick={onClose} style={{ flex: 1, minHeight: '48px', border: '1px solid var(--color-outline)', background: 'transparent', color: 'var(--color-on-surface)' }}>
          إلغاء
        </button>
      </div>
    </>
  )
}
