import { ProductCategoryBrandRow } from './ProductCategoryBrandRow.jsx'

export function ProductBasicInfoSection({ formData, inputChanged, isCustomBrand, brandSelectionChanged }) {
  return (
    <section className="form-section-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <span className="material-symbols-outlined text-primary" style={{ fontSize: '24px' }}>edit_note</span>
        <h3 style={{ fontSize: '20px', fontWeight: '600', margin: 0 }}>المعلومات الأساسية</h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label className="font-label-md text-on-surface-variant">اسم المنتج</label>
          <input
            className="form-input"
            placeholder="مثال: أحمر شفاه ميلانو بريميوم"
            type="text"
            name="title"
            value={formData.title}
            onChange={inputChanged}
            required
          />
        </div>

        <ProductCategoryBrandRow
          formData={formData}
          inputChanged={inputChanged}
          isCustomBrand={isCustomBrand}
          brandSelectionChanged={brandSelectionChanged}
        />

        <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label className="font-label-md text-on-surface-variant">الوصف</label>
          <textarea
            className="form-input"
            placeholder="اكتب وصفاً تفصيلياً للمنتج ومكوناته..."
            name="description"
            value={formData.description}
            onChange={inputChanged}
            style={{ height: '144px', resize: 'none' }}
          />
        </div>
      </div>
    </section>
  )
}
