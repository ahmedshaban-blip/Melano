export function ClientFormActions({ isSubmitting, setIsAddOpen }) {
  return (
    <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
      <button
        type="submit"
        disabled={isSubmitting}
        className="action-btn active"
        style={{ flex: 1, padding: '12px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}
      >
        {isSubmitting ? 'جاري الإضافة...' : 'حفظ'}
      </button>
      <button
        type="button"
        onClick={() => setIsAddOpen(false)}
        style={{
          padding: '12px 20px', borderRadius: '8px', border: '1px solid var(--color-outline-variant)',
          background: 'transparent', cursor: 'pointer'
        }}
      >
        إلغاء
      </button>
    </div>
  )
}
