export function QuickDiscountFormActions({ isSaving, onCancel }) {
  return (
    <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
      <button
        type="submit"
        disabled={isSaving}
        className="action-btn active"
        style={{
          flex: 1, padding: '12px', borderRadius: '10px', border: 'none',
          cursor: isSaving ? 'wait' : 'pointer', fontWeight: 'bold', fontSize: '14px',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
          backgroundColor: 'var(--color-primary)', color: '#ffffff'
        }}
      >
        {isSaving ? (
          <>
            <span className="material-symbols-outlined spin" style={{ fontSize: '18px' }}>sync</span>
            جاري الحفظ...
          </>
        ) : (
          <>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>check</span>
            حفظ التعديلات
          </>
        )}
      </button>

      <button
        type="button"
        onClick={onCancel}
        disabled={isSaving}
        style={{
          padding: '12px 18px', borderRadius: '10px', border: '1px solid var(--color-outline-variant)',
          backgroundColor: 'transparent', color: 'var(--color-on-surface-variant)',
          cursor: 'pointer', fontWeight: '600', fontSize: '14px'
        }}
      >
        إلغاء
      </button>
    </div>
  )
}