const saveMessages = {
  idle: 'حفظ المنتج',
  saving: 'جاري الحفظ...',
  success: 'تم الحفظ بنجاح',
}

export function AddProductPageHeader({ isEditMode, saveStatus, onCancel, onSubmit }) {
  return (
    <header className="dashboard-header">
      <div>
        <h2>{isEditMode ? 'تعديل بيانات المنتج' : 'إضافة منتج جديد'}</h2>
      </div>
      <div className="header-actions">
        <button
          className="action-btn action-btn--ghost"
          onClick={onCancel}
          disabled={saveStatus !== 'idle'}
        >
          إلغاء
        </button>

        <button
          className="save-product-btn"
          onClick={onSubmit}
          disabled={saveStatus !== 'idle'}
          style={
            saveStatus === 'success'
              ? { backgroundColor: 'var(--color-success, #1e7e34)', color: '#ffffff' }
              : {}
          }
        >
          {isEditMode && saveStatus === 'idle' ? 'تحديث المنتج' : saveMessages[saveStatus]}
        </button>
      </div>
    </header>
  )
}
