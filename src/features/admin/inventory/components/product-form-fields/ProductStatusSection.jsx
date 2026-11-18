export function ProductStatusSection({ formData, inputChanged }) {
  return (
    <section className="form-section-card" style={{ padding: '24px' }}>
      <label className="font-label-md text-on-surface-variant" style={{ display: 'block', marginBottom: '16px', fontWeight: '500' }}>حالة المنتج</label>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <label className="radio-label" style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer' }}>
          <input
            type="radio"
            name="status"
            value="نشط"
            checked={formData.status === 'نشط'}
            onChange={inputChanged}
            style={{ accentColor: 'var(--color-primary)', width: '16px', height: '16px', marginTop: '4px' }}
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span className="font-label-md" style={{ color: 'var(--color-on-surface)', fontWeight: '600' }}>نشط</span>
            <span style={{ fontSize: '11px', color: 'var(--color-outline)' }}>سيتم عرض المنتج في المتجر فوراً</span>
          </div>
        </label>

        <label className="radio-label" style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer' }}>
          <input
            type="radio"
            name="status"
            value="مسودة"
            checked={formData.status === 'مسودة'}
            onChange={inputChanged}
            style={{ accentColor: 'var(--color-primary)', width: '16px', height: '16px', marginTop: '4px' }}
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span className="font-label-md" style={{ color: 'var(--color-on-surface)', fontWeight: '600' }}>مسودة</span>
            <span style={{ fontSize: '11px', color: 'var(--color-outline)' }}>حفظ كمسودة للتعديل لاحقاً</span>
          </div>
        </label>
      </div>
    </section>
  )
}
