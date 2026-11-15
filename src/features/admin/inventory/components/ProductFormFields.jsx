import { defaultBrandOptions, customBrandOptionValue } from '../hooks/useProductForm.js'

export function ProductFormFields({
  formData,
  inputChanged,
  isCustomBrand,
  brandSelectionChanged,
  tags,
  tagInput,
  setTagInput,
  tagSubmitted,
  tagRemoved,
}) {
  return (
    <>
      <div className="add-product-main-col">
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

            <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label className="font-label-md text-on-surface-variant">القسم</label>                <select
                  className="form-input"
                  name="category"
                  value={formData.category}
                  onChange={inputChanged}
                >
                  <option value="العناية بالبشرة">العناية بالبشرة</option>
                  <option value="العناية بالشعر">العناية بالشعر</option>
                  <option value="مستلزمات الأطفال">مستلزمات الأطفال</option>
                  <option value="مكياج">المكياج</option>
                  <option value="عطور">العطور</option>
                  <option value="إكسسوارات">الإكسسوارات</option>
                </select>
              </div>

              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label className="font-label-md text-on-surface-variant">العلامة التجارية</label>
                <select
                  className="form-input"
                  name="brand"
                  value={isCustomBrand ? customBrandOptionValue : formData.brand}
                  onChange={brandSelectionChanged}
                >
                  {defaultBrandOptions.map((brand) => (
                    <option key={brand} value={brand}>{brand}</option>
                  ))}
                  <option value={customBrandOptionValue}>إدخال براند جديد كتابة</option>
                </select>

                {isCustomBrand ? (
                  <input
                    className="form-input"
                    placeholder="اكتب اسم البراند الجديد"
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={inputChanged}
                    required
                  />
                ) : null}
              </div>
            </div>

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

        <section className="form-section-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <span className="material-symbols-outlined text-primary" style={{ fontSize: '24px' }}>payments</span>
            <h3 style={{ fontSize: '20px', fontWeight: '600', margin: 0 }}>التسعير والمخزون</h3>
          </div>

          <div className="form-row form-row--pricing" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="font-label-md text-on-surface-variant">السعر النهائي للبيع (ج.م)</label>
              <input
                className="form-input"
                placeholder="0.00"
                type="number"
                step="0.01"
                name="price"
                value={formData.price}
                onChange={inputChanged}
                required
              />
            </div>

            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="font-label-md text-on-surface-variant">السعر قبل الخصم (ج.م)</label>
              <input
                className="form-input"
                placeholder="0.00"
                type="number"
                step="0.01"
                name="originalPrice"
                value={formData.originalPrice}
                onChange={inputChanged}
              />
            </div>

            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="font-label-md text-on-surface-variant">الكمية في المخزن</label>
              <input
                className="form-input"
                placeholder="100"
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={inputChanged}
              />
            </div>

            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="font-label-md text-on-surface-variant">حد أمان المخزون (للتنبيهات)</label>
              <input
                className="form-input"
                placeholder="5"
                type="number"
                name="minStockLevel"
                value={formData.minStockLevel ?? '5'}
                onChange={inputChanged}
              />
            </div>
          </div>
        </section>
      </div>

      <div className="add-product-side-col">
        <section className="form-section-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <span className="material-symbols-outlined text-primary" style={{ fontSize: '24px' }}>label</span>
            <h3 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>التنظيم</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="font-label-md text-on-surface-variant">المجموعات</label>
              <select
                className="form-input"
                name="collection"
                value={formData.collection}
                onChange={inputChanged}
              >
                <option value="مجموعة الصيف">مجموعة الصيف</option>
                <option value="إصدار محدود">إصدار محدود</option>
                <option value="الأكثر مبيعاً">الأكثر مبيعاً</option>
              </select>
            </div>

            <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label className="font-label-md text-on-surface-variant">الوسوم</label>
              <input
                className="form-input"
                placeholder="اضغط Enter للإضافة"
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={tagSubmitted}
              />

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
                {tags.map((tag) => (
                  <span className="tag-pill" key={tag}>
                    {tag}
                    <button type="button" onClick={() => tagRemoved(tag)}>
                      <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>close</span>
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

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
      </div>
    </>
  )
}
